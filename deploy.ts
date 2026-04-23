import {
  Contract,
  Account,
  json,
  RpcProvider,
} from "starknet";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();  // load the env variables from the .env file

async function DeployTesting() {
  const provider = new RpcProvider({
      nodeUrl: "https://starknet-sepolia.g.alchemy.com/starknet/version/rpc/v0_10/0VYKvhg9RnkmYD5_QSFi-bNsi7LKWalH",
  });

  // Check that communication with provider is OK
  const chainID = await provider.getChainId();
  console.log("chain Id =", chainID);

  // get the env elements
  const wallet_Addr = process.env.ArgentX_Addr;
  const sign_key = process.env.Priv_Key;

  if (!wallet_Addr || !sign_key) {
    throw new Error("Missing credentials");
  };

  const myAccount = new Account({
    provider: provider,
    address: wallet_Addr,
    signer: sign_key,
    cairoVersion: "1"
  });



  /*
  
  This commented out part of the code is because 
  the first time, the contarct has to be declared giving you teh classHash and then
  using the classHash to deploy it. And with my suprise i did not write the code to wait 
  for this since the code does not understand this and this gave me the classHash only,
   meaning the contarct has only the blueprint 
  to deploy it to, but not initialized!.....so i commented it out to again refactor the code 
  so that i use the classHash to deploy it simply....there are several ways of doing this!


  */ 


  //   // Read the Sierra contract class
  //  const sierra = json.parse(
  //   fs.readFileSync("./target/dev/counter_dapp_block_counter.contract_class.json").toString(
  //       "ascii"
  //   )
  //  );

  //   // Read the CASM compiled class
  //  const CASM = json.parse(
  //   fs.readFileSync("./target/dev/counter_dapp_block_counter.compiled_contract_class.json").toString(
  //       "ascii"
  //   )
  //  );

  //  // get the compiled class hash
  //  const compiledClassHash = hash.computeCompiledClassHash(CASM);
   
  //  // Declare the contarct to generate the classHash
  //  const declareResponse = await myAccount.declare({
  //   contract: sierra,
  //   casm: CASM,
  //   compiledClassHash
  //  });

  //  console.log("ClassHash:", declareResponse.class_hash);






   // this classHash was got from the declaration after it succeeded and the deployment failed!
  const myClassHash = "0x613dcba9acc50e3efe13eed0f9f00f4e80902197b4db58d5d5c43f32aba32df";
  console.log("The Declared ClassHash:", myClassHash);

   // Deploy the contract using the classhash and wait for the deployment instance!
   console.log("Deploying contract instance...");
   const deployResponse = await myAccount.deployContract({
    classHash: myClassHash
   });

   // waiting for the network to confirm
   console.log("Waiting for transaction:", deployResponse.transaction_hash);
   await provider.waitForTransaction(deployResponse.transaction_hash);
   console.log("Contract Successfully Depolyed!");

   // Fetch ABI and Connect
  const { abi } = await provider.getClassByHash(myClassHash);

  if (!abi) {
      throw new Error("There is No abi found!");
  }

    // Connect the new contract instance:
  const myTestContract = new Contract({
    abi: abi,
    address: deployResponse.contract_address,
    providerOrAccount: provider
  });
  console.log(" Test Contract Deployed at: ", myTestContract.address);

  // Save ABI TO file
  fs.writeFileSync("abi.json", JSON.stringify(abi, null, 2));



}

// my ClassHash: 0x613dcba9acc50e3efe13eed0f9f00f4e80902197b4db58d5d5c43f32aba32df
 // chain Id :  chain Id = 0x534e5f5345504f4c4941





                                                                                                


DeployTesting()
  .then(() => process.exit(0))
  .catch((error) => {
      console.error(error);
      process.exit(1);
  });