use anchor_lang::prelude::*;

declare_id!("5JxtoYkCJ5sGKqkmpaw86ryXYbeVS5gYZqx6MenSu7cm");

#[program]
pub mod analytics {
    use super::*;

    pub fn initialize_global_stats(ctx: Context<InitializeGlobalStats>) -> Result<()> {
        let global_stats = &mut ctx.accounts.global_stats;
        
        global_stats.total_tips = 0;
        global_stats.total_volume = 0;
        global_stats.active_users = 0;
        global_stats.last_update_timestamp = 0;
        global_stats.bump = ctx.bumps.global_stats;

        msg!("Global stats initialized");
        Ok(())
    }

    pub fn initialize_user_stats(ctx: Context<InitializeUserStats>) -> Result<()> {
        let user_stats = &mut ctx.accounts.user_stats;
        
        user_stats.user = ctx.accounts.user.key();
        user_stats.total_tips_sent = 0;
        user_stats.total_tips_received = 0;
        user_stats.total_amount_sent = 0;
        user_stats.total_amount_received = 0;
        user_stats.tips_sent_count = 0;
        user_stats.tips_received_count = 0;
        user_stats.first_tip_timestamp = 0;
        user_stats.last_activity_timestamp = 0;
        user_stats.bump = ctx.bumps.user_stats;

        msg!("User stats initialized for: {}", user_stats.user);
        Ok(())
    }

    //RENOMMÉ : update_tip_stats -> update_global_stats
    pub fn update_global_stats(
        ctx: Context<UpdateGlobalStats>,
        amount: u64,
    ) -> Result<()> {
        let global_stats = &mut ctx.accounts.global_stats;
        let clock = Clock::get()?;

        // Update global statistics
        global_stats.total_tips = global_stats.total_tips.checked_add(1)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        global_stats.total_volume = global_stats.total_volume.checked_add(amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        global_stats.last_update_timestamp = clock.unix_timestamp;

        // Track unique users (simplified)
        global_stats.active_users = global_stats.active_users.max(global_stats.total_tips / 10);

        msg!("Global stats updated: {} tips, {} volume", 
             global_stats.total_tips, 
             global_stats.total_volume);

        Ok(())
    }

    pub fn update_user_tip_sent(
        ctx: Context<UpdateUserStats>,
        amount: u64,
        timestamp: i64,
    ) -> Result<()> {
        let user_stats = &mut ctx.accounts.user_stats;

        user_stats.tips_sent_count = user_stats.tips_sent_count.checked_add(1)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        user_stats.total_amount_sent = user_stats.total_amount_sent.checked_add(amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        
        if user_stats.first_tip_timestamp == 0 {
            user_stats.first_tip_timestamp = timestamp;
        }
        user_stats.last_activity_timestamp = timestamp;

        msg!("User tip sent stats updated");
        Ok(())
    }

    pub fn update_user_tip_received(
        ctx: Context<UpdateUserStats>,
        amount: u64,
        timestamp: i64,
    ) -> Result<()> {
        let user_stats = &mut ctx.accounts.user_stats;

        user_stats.tips_received_count = user_stats.tips_received_count.checked_add(1)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        user_stats.total_amount_received = user_stats.total_amount_received.checked_add(amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        
        if user_stats.first_tip_timestamp == 0 {
            user_stats.first_tip_timestamp = timestamp;
        }
        user_stats.last_activity_timestamp = timestamp;

        msg!("User tip received stats updated");
        Ok(())
    }
}

//STRUCTURES DE DONNÉES

#[account]
pub struct UserStats {
    pub user: Pubkey,                    // 32 bytes
    pub total_tips_sent: u64,            // 8 bytes
    pub total_tips_received: u64,        // 8 bytes
    pub total_amount_sent: u64,          // 8 bytes
    pub total_amount_received: u64,      // 8 bytes
    pub tips_sent_count: u64,            // 8 bytes
    pub tips_received_count: u64,        // 8 bytes
    pub first_tip_timestamp: i64,        // 8 bytes
    pub last_activity_timestamp: i64,    // 8 bytes
    pub bump: u8,                        // 1 byte
}

#[account]
pub struct GlobalStats {
    pub total_tips: u64,                 // 8 bytes
    pub total_volume: u64,               // 8 bytes
    pub active_users: u64,               // 8 bytes
    pub last_update_timestamp: i64,      // 8 bytes
    pub bump: u8,                        // 1 byte
}

//CONTEXTS

#[derive(Accounts)]
pub struct InitializeGlobalStats<'info> {
    #[account(
        init,
        payer = payer,
        space = 8 + 8 + 8 + 8 + 8 + 1, // 41 bytes
        seeds = [b"global_stats"],
        bump
    )]
    pub global_stats: Account<'info, GlobalStats>,
    
    #[account(mut)]
    pub payer: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct InitializeUserStats<'info> {
    #[account(
        init,
        payer = payer,
        space = 8 + 32 + 8 + 8 + 8 + 8 + 8 + 8 + 8 + 8 + 1, // 105 bytes
        seeds = [b"user_stats", user.key().as_ref()],
        bump
    )]
    pub user_stats: Account<'info, UserStats>,
    
    /// CHECK: This account is safe because it's only used as a reference for PDA seed generation.
    pub user: AccountInfo<'info>,
    
    #[account(mut)]
    pub payer: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

// new name : UpdateTipStats UpdateGlobalStats
#[derive(Accounts)]
pub struct UpdateGlobalStats<'info> {
    #[account(
        mut,
        seeds = [b"global_stats"],
        bump = global_stats.bump
    )]
    pub global_stats: Account<'info, GlobalStats>,
}

#[derive(Accounts)]
pub struct UpdateUserStats<'info> {
    #[account(
        mut,
        seeds = [b"user_stats", user_stats.user.as_ref()],
        bump = user_stats.bump
    )]
    pub user_stats: Account<'info, UserStats>,
}

//GESTION D'ERREURS

#[error_code]
pub enum ErrorCode {
    #[msg("Arithmetic overflow")]
    ArithmeticOverflow,
    
    #[msg("Arithmetic underflow")]
    ArithmeticUnderflow,
}
