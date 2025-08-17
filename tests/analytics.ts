// tests successful, 4/4   12/08

import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import BN from "bn.js";
import { expect } from "chai";

describe("Analytics Program", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program: any = anchor.workspace.Analytics;
  const user1 = provider.wallet;
  
  before(async () => {
    console.log("Using main wallet with sufficient funds");
    const balance = await provider.connection.getBalance(user1.publicKey);
    console.log("Wallet balance:", balance / anchor.web3.LAMPORTS_PER_SOL, "SOL");
    console.log("Analytics Program ID:", program.programId.toString());
  });

  it("Should initialize global stats", async () => {
    const [globalStatsPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("global_stats")],
      program.programId
    );

    // Vérifier si le compte existe déjà
    const existingAccount = await provider.connection.getAccountInfo(globalStatsPda);
    if (existingAccount && existingAccount.data.length > 0) {
      console.log("Global stats account already exists - skipping initialization");
      return;
    }

    // @ts-ignore
    const tx = await program.methods
      .initializeGlobalStats()
      .accounts({
        globalStats: globalStatsPda,
        payer: user1.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log("Global stats initialized successfully");
    console.log("Transaction signature:", tx);
  });

  it("Should initialize user stats", async () => {
    // Seeds exactes
    const [userStatsPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("user_stats"), user1.publicKey.toBuffer()],
      program.programId
    );

    //Vérifier si existe déjà
    const existingAccount = await provider.connection.getAccountInfo(userStatsPda);
    if (existingAccount && existingAccount.data.length > 0) {
      console.log("User stats account already exists on devnet - skipping initialization");
      return;
    }

    // @ts-ignore
    const tx = await program.methods
      .initializeUserStats()
      .accounts({
        userStats: userStatsPda,
        user: user1.publicKey,
        payer: user1.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log("User stats initialized successfully");
    console.log("Transaction signature:", tx);
  });

  it("Should update global stats", async () => {
    const amount = new BN(1000000);
    const [globalStatsPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("global_stats")],
      program.programId
    );

    // @ts-ignore
    const tx = await program.methods
      .updateGlobalStats(amount)
      .accounts({
        globalStats: globalStatsPda,
      })
      .rpc();

    console.log("Global stats updated successfully");
    console.log("Transaction signature:", tx);
  });

  it("Should update user tip sent stats", async () => {
    const amount = new BN(1000000);
    const timestamp = new BN(Math.floor(Date.now() / 1000));
    
    // Mêmes seeds exactes que pour l'initialisation
    const [userStatsPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("user_stats"), user1.publicKey.toBuffer()],
      program.programId
    );

    // @ts-ignore
    const tx = await program.methods
      .updateUserTipSent(amount, timestamp)
      .accounts({
        userStats: userStatsPda,
      })
      .rpc();

    console.log("User tip sent stats updated on DEVNET:", tx);
  });
});
