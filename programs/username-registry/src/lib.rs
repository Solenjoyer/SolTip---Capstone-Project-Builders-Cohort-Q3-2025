// test modifié, nouvel ID

use anchor_lang::prelude::*;

declare_id!("9UHAk51cviBw8fQVCiDJLxteGfX8dBv3UJzrmd6sqNfU");

#[program]
pub mod username_registry {
    use super::*;

    pub fn register_username(
        ctx: Context<RegisterUsername>,
        username: String,
        bio: String,
        avatar_url: String,
    ) -> Result<()> {
        // Validation de la longueur du username
        if username.len() < 3 {
            return Err(ErrorCode::UsernameTooShort.into());
        }
        if username.len() > 20 {
            return Err(ErrorCode::UsernameTooLong.into());
        }

        // Validation des caractères (alphanumeric + underscore uniquement)
        if !username.chars().all(|c| c.is_alphanumeric() || c == '_') {
            return Err(ErrorCode::InvalidUsernameFormat.into());
        }

        let username_account = &mut ctx.accounts.username_account;
        let clock = Clock::get()?;

        // Initialisation du compte username
        username_account.owner = ctx.accounts.owner.key();
        username_account.username = username;
        username_account.bio = bio;
        username_account.avatar_url = avatar_url;
        username_account.social_links = Vec::new();
        username_account.created_at = clock.unix_timestamp;
        username_account.updated_at = clock.unix_timestamp;
        username_account.bump = ctx.bumps.username_account;

        msg!("Username registered: {}", username_account.username);
        Ok(())
    }

    pub fn update_profile(
        ctx: Context<UpdateProfile>,
        bio: Option<String>,
        avatar_url: Option<String>,
        social_links: Option<Vec<String>>,
    ) -> Result<()> {
        let username_account = &mut ctx.accounts.username_account;
        let clock = Clock::get()?;

        // Mise à jour des champs si fournis
        if let Some(new_bio) = bio {
            username_account.bio = new_bio;
        }
        
        if let Some(new_avatar) = avatar_url {
            username_account.avatar_url = new_avatar;
        }
        
        if let Some(new_links) = social_links {
            if new_links.len() > 5 {
                return Err(ErrorCode::TooManySocialLinks.into());
            }
            username_account.social_links = new_links;
        }

        username_account.updated_at = clock.unix_timestamp;

        msg!("Profile updated for: {}", username_account.username);
        Ok(())
    }

    pub fn check_availability(ctx: Context<CheckAvailability>) -> Result<bool> {
        // Si on arrive ici, c'est que le PDA n'existe pas (sinon Anchor fail)
        msg!("Username is available");
        Ok(true)
    }
}

//STRUCTURES DE DONNÉES

#[account]
pub struct UsernameAccount {
    pub owner: Pubkey,           // 32 bytes
    pub username: String,        // 4 + max 20 = 24 bytes
    pub bio: String,            // 4 + max 200 = 204 bytes
    pub avatar_url: String,     // 4 + max 200 = 204 bytes
    pub social_links: Vec<String>, // 4 + (4 + 100) * 5 = 524 bytes max
    pub created_at: i64,        // 8 bytes
    pub updated_at: i64,        // 8 bytes
    pub bump: u8,               // 1 byte
}

//CONTEXTS

#[derive(Accounts)]
#[instruction(username: String)]
pub struct RegisterUsername<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + 32 + 24 + 204 + 204 + 524 + 8 + 8 + 1, // 1013 bytes
        seeds = [b"username", username.as_bytes()],
        bump
    )]
    pub username_account: Account<'info, UsernameAccount>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct UpdateProfile<'info> {
    #[account(
        mut,
        has_one = owner,
        seeds = [b"username", username_account.username.as_bytes()],
        bump = username_account.bump
    )]
    pub username_account: Account<'info, UsernameAccount>,
    
    pub owner: Signer<'info>,
}

#[derive(Accounts)]
#[instruction(username: String)]
pub struct CheckAvailability<'info> {
    #[account(
        seeds = [b"username", username.as_bytes()],
        bump
    )]
    pub username_account: Option<Account<'info, UsernameAccount>>,
}

//GESTION D'ERREURS

#[error_code]
pub enum ErrorCode {
    #[msg("Username must be at least 3 characters long")]
    UsernameTooShort,
    
    #[msg("Username must be at most 20 characters long")]
    UsernameTooLong,
    
    #[msg("Username can only contain letters, numbers, and underscores")]
    InvalidUsernameFormat,
    
    #[msg("Username is already taken")]
    UsernameAlreadyTaken,
    
    #[msg("Too many social links (maximum 5)")]
    TooManySocialLinks,
}
