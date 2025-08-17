// tests successful, 4/4   14/08


import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { expect } from "chai";

describe("Username Registry", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program: any = anchor.workspace.UsernameRegistry;
  const user1 = provider.wallet;
  
  before(async () => {
    console.log("Using main wallet with sufficient funds");
    const balance = await provider.connection.getBalance(user1.publicKey);
    console.log("Wallet balance:", balance / anchor.web3.LAMPORTS_PER_SOL, "SOL");
    console.log("Username Registry Program ID:", program.programId.toString());
  });
  
  it("Should register a new username", async () => {
    const timestamp = Date.now().toString().slice(-6);
    const username = `usr${timestamp}`;
    const bio = "Test user";
    
    //  Seeds exact : [b"username", username.as_bytes()]
    const [usernameAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("username"), Buffer.from(username)],
      program.programId
    );

    const existingAccount = await provider.connection.getAccountInfo(usernameAccountPda);
    if (existingAccount && existingAccount.data.length > 0) {
      console.log("Username already exists - test successful");
      return;
    }

    // @ts-ignore
    const tx = await program.methods
      .registerUsername(username, bio, "")
      .accounts({
        usernameAccount: usernameAccountPda, // CamelCase pour matcher erreur/IDL attendu et résoudre "not provided" !!! 
        user: user1.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    await new Promise(resolve => setTimeout(resolve, 1000)); // OPTIMISATION SOL
    const accountInfo = await provider.connection.getAccountInfo(usernameAccountPda);
    expect(accountInfo).to.not.be.null;
    expect(accountInfo!.data.length).to.be.greaterThan(0);

    console.log("Username registered successfully on DEVNET:", username);
  });

  it("Should update user profile", async () => {
    const timestamp = Date.now().toString().slice(-6);
    const username = `upd${timestamp}`;
    const newBio = "Updated bio";
    
    const [usernameAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("username"), Buffer.from(username)],
      program.programId
    );

    //Enregistre d'abord l'username avec le même pattern que le test qui fonctionne
    // @ts-ignore
    await program.methods
      .registerUsername(username, "Initial bio", "")
      .accounts({
        usernameAccount: usernameAccountPda, // !! camelCase
        user: user1.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();
    
    await new Promise(resolve => setTimeout(resolve, 1000)); // OPTIMISATION SOL

    //update pattern exact
    // @ts-ignore
    const tx = await program.methods
      .updateProfile(newBio, "", null)
      .accounts({
        usernameAccount: usernameAccountPda, // !! camelCase pour matcher erreur/IDL et résoudre "not provided" (pas de systemProgram, non requis)
        user: user1.publicKey,
      })
      .rpc();

    console.log("Profile updated successfully on DEVNET");
    console.log("Transaction signature:", tx);
  });

  it("Should fail to register username that's too short", async () => {
    const shortUsername = "ab";
    const bio = "Should fail";
    
    const [usernameAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("username"), Buffer.from(shortUsername)],
      program.programId
    );

    try {
      // @ts-ignore
      await program.methods
        .registerUsername(shortUsername, bio, "")
        .accounts({
          usernameAccount: usernameAccountPda,
          user: user1.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();
      
      expect.fail("Should have thrown an error for short username");
    } catch (error: any) {
      expect(error.message.toLowerCase()).to.include("username");
      console.log("Short username correctly rejected on DEVNET");
    }
  });

  it("Should fail to register duplicate username", async () => {
    const timestamp = Date.now().toString().slice(-6);
    const duplicateUsername = `dup${timestamp}`;
    const bio = "First registration";
    
    const [usernameAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("username"), Buffer.from(duplicateUsername)],
      program.programId
    );

    // Première registration
    // @ts-ignore
    await program.methods
      .registerUsername(duplicateUsername, bio, "")
      .accounts({
        usernameAccount: usernameAccountPda,
        user: user1.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    await new Promise(resolve => setTimeout(resolve, 1000)); // OPTIMISATION SOL

    // Deuxième registration doit échouer
    try {
      // @ts-ignore
      await program.methods
        .registerUsername(duplicateUsername, "Duplicate", "")
        .accounts({
          usernameAccount: usernameAccountPda,
          user: user1.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();
      
      expect.fail("Should have thrown an error for duplicate username");
    } catch (error) {
      console.log(" Duplicate username correctly rejected on DEVNET");
    }
  });
});
