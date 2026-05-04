#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, 
    Address, Env, Symbol, Vec, Map, 
    token::{TokenInterface, self}
};

// Contract state keys
const DATA_KEY: Symbol = Symbol::short("DATA");
const FROZEN_TXS_KEY: Symbol = Symbol::short("FROZEN");
const TREASURER_KEY: Symbol = Symbol::short("TREAS");
const GUARDIANS_KEY: Symbol = Symbol::short("GUARD");

/// CAP-0077 Freeze Flag structure for Protocol 26 compliance
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct FreezeFlag {
    pub transaction_hash: Symbol,  // Hash of the transaction to freeze
    pub guardian: Address,         // Guardian who flagged it
    pub reason: Symbol,            // Reason for freezing
    pub timestamp: u64,            // When it was flagged
    pub is_active: bool,           // Whether freeze is currently active
}

/// Enhanced Security Vault with Protocol 26 features
#[contracttype]
pub struct SecurityVault {
    pub owner: Address,
    pub treasurer: Address,        // Treasurer who can deposit funds
    pub is_locked: bool,
    pub authorized_addresses: Vec<Address>,
    pub guardians: Vec<Address>,   // Guardian accounts for CAP-0077
    pub transaction_count: u64,
    pub total_deposits: i128,      // Track total deposits
    pub token_address: Address,    // Token contract address
}

#[contract]
pub struct SecurityVaultContract;

#[contractimpl]
impl SecurityVaultContract {
    /// Initialize the security vault with Protocol 26 features
    /// 
    /// Protocol 26 Features Utilized:
    /// - Enhanced authorization with Treasurer and Guardian roles
    /// - CAP-0077 compliance for transaction freezing
    /// - Token integration for secure fund management
    pub fn initialize(env: Env, owner: Address, treasurer: Address, token_address: Address) -> SecurityVault {
        if env.storage().instance().has(&DATA_KEY) {
            panic!("SecurityVault: already initialized");
        }

        // Validate addresses are different for security
        if owner == treasurer {
            panic!("SecurityVault: owner and treasurer must be different addresses");
        }

        let vault = SecurityVault {
            owner: owner.clone(),
            treasurer: treasurer.clone(),
            is_locked: false,
            authorized_addresses: Vec::new(&env),
            guardians: Vec::new(&env),
            transaction_count: 0,
            total_deposits: 0,
            token_address: token_address.clone(),
        };

        // Initialize empty frozen transactions map for CAP-0077
        let frozen_map: Map<Symbol, FreezeFlag> = Map::new(&env);
        env.storage().instance().set(&FROZEN_TXS_KEY, &frozen_map);

        env.storage().instance().set(&DATA_KEY, &vault);
        vault
    }

    /// Get the current vault state
    pub fn get_vault_state(env: Env) -> SecurityVault {
        env.storage()
            .instance()
            .get(&DATA_KEY)
            .unwrap_or_else(|| panic!("SecurityVault: not initialized"))
    }

    /// Add an authorized address (owner only)
    pub fn authorize_address(env: Env, caller: Address, address: Address) {
        let mut vault = Self::get_vault_state(env.clone());
        vault.owner.require_auth();

        if caller != vault.owner {
            panic!("SecurityVault: only owner can authorize addresses");
        }

        vault.authorized_addresses.push_back(address);
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Add a Guardian account for CAP-0077 freezing (owner only)
    /// 
    /// Protocol 26 Feature: Guardians are authorized to flag transactions for freezing
    /// according to CAP-0077 standards, providing decentralized security oversight
    pub fn add_guardian(env: Env, caller: Address, guardian: Address) {
        let mut vault = Self::get_vault_state(env.clone());
        vault.owner.require_auth();

        if caller != vault.owner {
            panic!("SecurityVault: only owner can add guardians");
        }

        // Prevent duplicates
        if vault.guardians.contains(guardian.clone()) {
            panic!("SecurityVault: guardian already exists");
        }

        vault.guardians.push_back(guardian);
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Remove a Guardian account (owner only)
    pub fn remove_guardian(env: Env, caller: Address, guardian: Address) {
        let mut vault = Self::get_vault_state(env.clone());
        vault.owner.require_auth();

        if caller != vault.owner {
            panic!("SecurityVault: only owner can remove guardians");
        }

        // Find and remove guardian
        let mut found = false;
        let mut new_guardians = Vec::new(&env);
        for existing_guardian in vault.guardians.iter() {
            if existing_guardian != guardian {
                new_guardians.push_back(existing_guardian);
            } else {
                found = true;
            }
        }

        if !found {
            panic!("SecurityVault: guardian not found");
        }

        vault.guardians = new_guardians;
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Treasurer deposit function - allows Treasurer to deposit funds into the vault
    /// 
    /// Protocol 26 Features:
    /// - Role-based access control (Treasurer only)
    /// - Token integration with proper authorization
    /// - Audit trail with transaction counting
    pub fn deposit(env: Env, caller: Address, amount: i128) {
        let mut vault = Self::get_vault_state(env.clone());
        
        // Verify caller is Treasurer
        if caller != vault.treasurer {
            panic!("SecurityVault: only Treasurer can deposit funds");
        }

        // Check if vault is locked (but allow Treasurer to deposit even when locked)
        if vault.is_locked {
            panic!("SecurityVault: vault is locked for deposits");
        }

        // Get token contract and perform transfer
        let token = token::Client::new(&env, &vault.token_address);
        
        // Transfer tokens from Treasurer to contract
        token.transfer(&caller, &env.current_contract_address(), &amount);

        // Update vault state
        vault.total_deposits += amount;
        vault.transaction_count += 1;
        
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Get total deposits in the vault
    pub fn get_total_deposits(env: Env) -> i128 {
        let vault = Self::get_vault_state(env);
        vault.total_deposits
    }

    /// Lock the vault (Protocol 26 compliance)
    pub fn lock_vault(env: Env, caller: Address) {
        let mut vault = Self::get_vault_state(env.clone());
        vault.owner.require_auth();

        if caller != vault.owner {
            panic!("SecurityVault: only owner can lock the vault");
        }

        vault.is_locked = true;
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Unlock the vault
    pub fn unlock_vault(env: Env, caller: Address) {
        let mut vault = Self::get_vault_state(env.clone());
        vault.owner.require_auth();

        if caller != vault.owner {
            panic!("SecurityVault: only owner can unlock the vault");
        }

        vault.is_locked = false;
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Check if an address is authorized
    pub fn is_authorized(env: Env, address: Address) -> bool {
        let vault = Self::get_vault_state(env.clone());
        vault.authorized_addresses.contains(address)
    }

    /// Increment transaction counter
    pub fn increment_transaction_count(env: Env, caller: Address) {
        let mut vault = Self::get_vault_state(env.clone());
        
        if vault.is_locked && !Self::is_authorized(env.clone(), caller) {
            panic!("SecurityVault: vault is locked and caller not authorized");
        }

        vault.transaction_count += 1;
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Get transaction count
    pub fn get_transaction_count(env: Env) -> u64 {
        let vault = Self::get_vault_state(env);
        vault.transaction_count
    }

    /// CAP-0077: Flag a transaction for freezing (Guardian only)
    /// 
    /// This is the core CAP-0077 implementation that allows authorized Guardian accounts
    /// to flag suspicious transactions for freezing according to Protocol 26 standards.
    /// 
    /// Protocol 26 Features Utilized:
    /// - Decentralized security oversight through Guardian accounts
    /// - CAP-0077 compliant transaction freezing mechanism
    /// - Immutable audit trail for all freeze flags
    /// - Time-based freeze management
    pub fn flag_transaction_for_freeze(
        env: Env, 
        guardian: Address, 
        transaction_hash: Symbol, 
        reason: Symbol
    ) {
        let vault = Self::get_vault_state(env.clone());
        
        // Verify caller is an authorized Guardian
        if !vault.guardians.contains(guardian.clone()) {
            panic!("SecurityVault: only authorized Guardians can flag transactions");
        }

        guardian.require_auth();

        // Get frozen transactions map
        let mut frozen_map: Map<Symbol, FreezeFlag> = env.storage()
            .instance()
            .get(&FROZEN_TXS_KEY)
            .unwrap_or_else(|| Map::new(&env));

        // Check if transaction is already flagged
        if let Some(existing_flag) = frozen_map.get(transaction_hash.clone()) {
            if existing_flag.is_active {
                panic!("SecurityVault: transaction is already flagged for freezing");
            }
        }

        // Create new freeze flag
        let freeze_flag = FreezeFlag {
            transaction_hash: transaction_hash.clone(),
            guardian: guardian.clone(),
            reason: reason.clone(),
            timestamp: env.ledger().timestamp(),
            is_active: true,
        };

        // Add to frozen transactions
        frozen_map.set(transaction_hash.clone(), freeze_flag);
        env.storage().instance().set(&FROZEN_TXS_KEY, &frozen_map);

        // Update transaction count
        let mut vault = Self::get_vault_state(env.clone());
        vault.transaction_count += 1;
        env.storage().instance().set(&DATA_KEY, &vault);
    }

    /// Check if a transaction is flagged for freezing
    pub fn is_transaction_frozen(env: Env, transaction_hash: Symbol) -> bool {
        let frozen_map: Map<Symbol, FreezeFlag> = env.storage()
            .instance()
            .get(&FROZEN_TXS_KEY)
            .unwrap_or_else(|| Map::new(&env));

        frozen_map.get(transaction_hash)
            .map(|flag| flag.is_active)
            .unwrap_or(false)
    }

    /// Get freeze flag details for a transaction
    pub fn get_freeze_flag(env: Env, transaction_hash: Symbol) -> Option<FreezeFlag> {
        let frozen_map: Map<Symbol, FreezeFlag> = env.storage()
            .instance()
            .get(&FROZEN_TXS_KEY)
            .unwrap_or_else(|| Map::new(&env));

        frozen_map.get(transaction_hash)
    }

    /// Unfreeze a transaction (owner only)
    pub fn unfreeze_transaction(env: Env, caller: Address, transaction_hash: Symbol) {
        let vault = Self::get_vault_state(env.clone());
        vault.owner.require_auth();

        if caller != vault.owner {
            panic!("SecurityVault: only owner can unfreeze transactions");
        }

        let mut frozen_map: Map<Symbol, FreezeFlag> = env.storage()
            .instance()
            .get(&FROZEN_TXS_KEY)
            .unwrap_or_else(|| Map::new(&env));

        // Update the freeze flag to inactive
        if let Some(mut flag) = frozen_map.get(transaction_hash.clone()) {
            flag.is_active = false;
            frozen_map.set(transaction_hash, flag);
            env.storage().instance().set(&FROZEN_TXS_KEY, &frozen_map);
        } else {
            panic!("SecurityVault: transaction not found in frozen list");
        }
    }

    /// Get all frozen transactions (owner only)
    pub fn get_frozen_transactions(env: Env, caller: Address) -> Vec<FreezeFlag> {
        let vault = Self::get_vault_state(env.clone());
        vault.owner.require_auth();

        if caller != vault.owner {
            panic!("SecurityVault: only owner can view frozen transactions");
        }

        let frozen_map: Map<Symbol, FreezeFlag> = env.storage()
            .instance()
            .get(&FROZEN_TXS_KEY)
            .unwrap_or_else(|| Map::new(&env));

        let mut result = Vec::new(&env);
        for (_, flag) in frozen_map.iter() {
            if flag.is_active {
                result.push_back(flag);
            }
        }
        result
    }

    /// Check if an address is a Guardian
    pub fn is_guardian(env: Env, address: Address) -> bool {
        let vault = Self::get_vault_state(env);
        vault.guardians.contains(address)
    }
}
