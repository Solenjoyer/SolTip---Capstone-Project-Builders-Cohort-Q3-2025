use anchor_lang::prelude::*;
use anchor_lang::system_program;

declare_id!("AEhNdBj1VasP2RfKKX8hswkQ1kg7J18ozuzso1cwMKoS");

#[program]
pub mod tipping {
    use super::*;

    pub fn initialize_tip_account(ctx: Context<InitializeTipAccount>) -> Result<()> {
        let tip_account = &mut ctx.accounts.tip_account;
        
        tip_account.recipient = ctx.accounts.recipient.key();
        tip_account.total_received = 0;
        tip_account.total_tips_count = 0;
        tip_account.withdrawable_amount = 0;
        tip_account.bump = ctx.bumps.tip_account;

        msg!("Tip account initialized for: {}", tip_account.recipient);
        Ok(())
    }

    pub fn send_tip(
        ctx: Context<SendTip>,
        username: String,
        amount: u64,        // u64 natif - Anchor gère la conversion
        message: String,
        timestamp: i64,     // i64 natif - Anchor gère la conversion
    ) -> Result<()> {
        if amount == 0 {
            return Err(ErrorCode::InvalidTipAmount.into());
        }

        if message.len() > 200 {
            return Err(ErrorCode::MessageTooLong.into());
        }

        // Transfer SOL from sender to tip account
        let transfer_instruction = system_program::Transfer {
            from: ctx.accounts.sender.to_account_info(),
            to: ctx.accounts.tip_account.to_account_info(),
        };
        
        let transfer_ctx = CpiContext::new(
            ctx.accounts.system_program.to_account_info(),
            transfer_instruction,
        );
        
        system_program::transfer(transfer_ctx, amount)?;

        // Update tip account
        let tip_account = &mut ctx.accounts.tip_account;
        tip_account.total_received = tip_account.total_received.checked_add(amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        tip_account.total_tips_count = tip_account.total_tips_count.checked_add(1)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        tip_account.withdrawable_amount = tip_account.withdrawable_amount.checked_add(amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;

        // Create tip record
        let tip_record = &mut ctx.accounts.tip_record;
        
        tip_record.sender = ctx.accounts.sender.key();
        tip_record.recipient = tip_account.recipient;
        tip_record.amount = amount;
        tip_record.message = message;
        tip_record.timestamp = timestamp;
        tip_record.bump = ctx.bumps.tip_record;

        msg!("Tip sent: {} lamports from {} to {} (username: {})", 
             amount, 
             ctx.accounts.sender.key(), 
             tip_account.recipient,
             username);

        Ok(())
    }

    pub fn withdraw_tips(ctx: Context<WithdrawTips>, amount: u64) -> Result<()> {
        // Vérifications d'abord
        if amount == 0 {
            return Err(ErrorCode::InvalidWithdrawAmount.into());
        }

        if amount > ctx.accounts.tip_account.withdrawable_amount {
            return Err(ErrorCode::InsufficientFunds.into());
        }

        // Extraction des AccountInfo avant les emprunts mutables
        let tip_account_info = ctx.accounts.tip_account.to_account_info();
        let recipient_info = ctx.accounts.recipient.to_account_info();

        // Transfer SOL dans un scope limité

        //pb corrigé
        {
            let mut tip_lamports = tip_account_info.try_borrow_mut_lamports()?;
            let mut recipient_lamports = recipient_info.try_borrow_mut_lamports()?;
            
            **tip_lamports = tip_lamports.checked_sub(amount)
                .ok_or(ErrorCode::ArithmeticUnderflow)?;
            **recipient_lamports = recipient_lamports.checked_add(amount)
                .ok_or(ErrorCode::ArithmeticOverflow)?;
        }

        // Mise à jour du compte après le transfer
        //tip account
        let tip_account = &mut ctx.accounts.tip_account;
        tip_account.withdrawable_amount = tip_account.withdrawable_amount.checked_sub(amount)
            .ok_or(ErrorCode::ArithmeticUnderflow)?;

        msg!("Withdrawn {} lamports to {}", amount, ctx.accounts.recipient.key());
        Ok(())
    }
}

//STRUCTURES DE DONNÉES

#[account]
pub struct TipAccount {
    pub recipient: Pubkey,        // 32 bytes
    pub total_received: u64,      // 8 bytes
    pub total_tips_count: u64,    // 8 bytes
    pub withdrawable_amount: u64, // 8 bytes
    pub bump: u8,                 // 1 byte
}

#[account]
pub struct TipRecord {
    pub sender: Pubkey,           // 32 bytes
    pub recipient: Pubkey,        // 32 bytes
    pub amount: u64,              // 8 bytes
    pub message: String,          // 4 + max 200 = 204 bytes
    pub timestamp: i64,           // 8 bytes
    pub bump: u8,                 // 1 byte
}

//CONTEXTS

#[derive(Accounts)]
pub struct InitializeTipAccount<'info> {
    #[account(
        init,
        payer = payer,
        space = 8 + 32 + 8 + 8 + 8 + 1, // 65 bytes
        seeds = [b"tip_account", recipient.key().as_ref()],
        bump
    )]
    pub tip_account: Account<'info, TipAccount>,
    
    /// CHECK: This account is safe because it's only used as a reference for PDA seed generation
    ///  The program will verify ownership by other means
    pub recipient: AccountInfo<'info>,
    
    #[account(mut)]
    pub payer: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(username: String, amount: u64, message: String, timestamp: i64)]
pub struct SendTip<'info> {
    #[account(
        mut,
        seeds = [b"tip_account", tip_account.recipient.as_ref()],
        bump = tip_account.bump
    )]
    pub tip_account: Account<'info, TipAccount>,
    
    #[account(
        init,
        payer = sender,
        space = 8 + 32 + 32 + 8 + 204 + 8 + 1, // 293 bytes
        seeds = [
            b"tip_record", 
            sender.key().as_ref(),
            tip_account.key().as_ref(),
            &timestamp.to_le_bytes() // Conversion directe i64 [u8; 8]
        ],
        bump
    )]
    pub tip_record: Account<'info, TipRecord>,
    
    #[account(mut)]
    pub sender: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct WithdrawTips<'info> {
    #[account(
        mut,
        has_one = recipient,
        seeds = [b"tip_account", recipient.key().as_ref()],
        bump = tip_account.bump
    )]
    pub tip_account: Account<'info, TipAccount>,
    
    #[account(mut)]
    pub recipient: Signer<'info>,
}

//GESTION D'ERREURS
// permet de sécuriser

#[error_code]
pub enum ErrorCode {
    #[msg("Invalid tip amount - must be greater than 0")]
    InvalidTipAmount,
    
    #[msg("Message is too long - maximum 200 characters")]
    MessageTooLong,
    
    #[msg("Insufficient funds for withdrawal")]
    InsufficientFunds,
    
    #[msg("Invalid withdrawal amount - must be greater than 0")]
    InvalidWithdrawAmount,
    
    #[msg("Arithmetic overflow")]
    ArithmeticOverflow,
    
    #[msg("Arithmetic underflow")]
    ArithmeticUnderflow,
}
