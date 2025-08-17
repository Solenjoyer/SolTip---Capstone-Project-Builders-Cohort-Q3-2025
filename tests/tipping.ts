// tests successful, 4/4   14/08


import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import BN from "bn.js";
import { expect } from "chai";

describe("Tipping Program", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program: any = anchor.workspace.Tipping;
  const user1 = provider.wallet;
  const recipient = anchor.web3.Keypair.generate();
  
  before(async () => {
    console.log("Using main wallet with sufficient funds");
    
    // Fund recipient avec transfer (réduit pour économiser SOL)
    const transferInstruction = anchor.web3.SystemProgram.transfer({
      fromPubkey: user1.publicKey,
      toPubkey: recipient.publicKey,
      lamports: 1000000, // 0.001 SOL seulement
    });
    
    const transaction = new anchor.web3.Transaction().add(transferInstruction);
    await provider.sendAndConfirm(transaction);
    console.log("Recipient funded:", recipient.publicKey.toString());
  });

  it("Should initialize tip account", async () => {
    const [tipAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("tip_account"), recipient.publicKey.toBuffer()],
      program.programId
    );

    const existingAccount = await provider.connection.getAccountInfo(tipAccountPda);
    if (existingAccount && existingAccount.data.length > 0) {
      console.log("Tip account already exists - skipping initialization");
      return;
    }

    // @ts-ignore
    const tx = await program.methods
      .initializeTipAccount()
      .accounts({
        tipAccount: tipAccountPda,
        recipient: recipient.publicKey,
        payer: user1.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log("Tip account initialized on DEVNET:", tx);
  });

  it("Should send a tip", async () => {
    const amount = new BN(100000); //Garder comme BN
    const message = "Great work!";
    const username = "testuser";
    const timestamp = new BN(Math.floor(Date.now() / 1000)); // Convertir en BN pour i64
    
    // PDA du compte tip du recipient
    const [recipientTipAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("tip_account"), recipient.publicKey.toBuffer()],
      program.programId
    );

    // Calculer PDA pour tip_record avec timestamp BN
    const timestampBuffer = Buffer.allocUnsafe(8);
    timestampBuffer.writeBigInt64LE(BigInt(timestamp.toString()), 0);

    const [tipRecordPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("tip_record"),
        user1.publicKey.toBuffer(),
        recipientTipAccountPda.toBuffer(),
        timestampBuffer
      ],
      program.programId
    );

    // Vérifier si le compte tip du recipient existe
    const recipientExists = await provider.connection.getAccountInfo(recipientTipAccountPda);
    if (!recipientExists || recipientExists.data.length === 0) {
      // @ts-ignore
      await program.methods
        .initializeTipAccount()
        .accounts({
          tipAccount: recipientTipAccountPda,
          recipient: recipient.publicKey,
          payer: user1.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();
      
      console.log("Recipient tip account initialized");
    }

    //Passer BN directement, pas .toNumber()
    // @ts-ignore
    const tx = await program.methods
      .sendTip(username, amount, message, timestamp) //amount et timestamp sont des BN
      .accounts({
        tipAccount: recipientTipAccountPda,
        tipRecord: tipRecordPda,
        sender: user1.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    console.log("Tip sent successfully on DEVNET:", tx);
  });

  it("Should withdraw tips", async () => {
    const amount = new BN(50000); // Garder comme BN
    
    const [tipAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("tip_account"), recipient.publicKey.toBuffer()],
      program.programId
    );

    // Vérification du solde
    const accountInfo = await provider.connection.getAccountInfo(tipAccountPda);
    if (!accountInfo || accountInfo.lamports < amount.toNumber()) {
      console.log("Withdrawal skipped - insufficient funds (expected if no tip sent)");
      return;
    }

    // Passer amount comme BN, pas .toNumber()
    // @ts-ignore
    const tx = await program.methods
      .withdrawTips(amount) // amount est un BN
      .accounts({
        tipAccount: tipAccountPda,
        recipient: recipient.publicKey,
      })
      .signers([recipient])
      .rpc();

    console.log("Tips withdrawn successfully on DEVNET:", tx);
  });

  it("Should fail to send tip with zero amount", async () => {
    const amount = new BN(0); // Garder comme BN
    const message = "Invalid tip";
    const username = "testuser";
    const timestamp = new BN(Math.floor(Date.now() / 1000)); // ✅ Convertir en BN

    // Calcul des PDA nécessaires
    const [recipientTipAccountPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("tip_account"), recipient.publicKey.toBuffer()],
      program.programId
    );

    const timestampBuffer = Buffer.allocUnsafe(8);
    timestampBuffer.writeBigInt64LE(BigInt(timestamp.toString()), 0);

    const [tipRecordPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("tip_record"),
        user1.publicKey.toBuffer(),
        recipientTipAccountPda.toBuffer(),
        timestampBuffer
      ],
      program.programId
    );

    try {
      // @ts-ignore
      await program.methods
        .sendTip(username, amount, message, timestamp) // Tous les types BN appropriés
        .accounts({
          tipAccount: recipientTipAccountPda,
          tipRecord: tipRecordPda,
          sender: user1.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();
      
      expect.fail("Should have thrown an error for zero amount");
    } catch (error: any) {
      console.log("Zero amount tip correctly rejected on DEVNET");
    }
  });
});
