import React from "react";
import { useHistory } from "react-router-dom";

function Home() {
  const history = useHistory();
  const redirect_to_roles = () => {
    history.push("/roles");
  };
  const redirect_to_addmed = () => {
    history.push("/addmed");
  };
  const redirect_to_supply = () => {
    history.push("/supply");
  };
  const redirect_to_track = () => {
    history.push("/track");
  };
  return (
    <div>
      <h3>Pharma Supply Chain Flow :- </h3>
      <br />
      <h6>
        (Note: Here <u>Owner</u> is the person who deployed the smart contract
        on the blockchain)
      </h6>
      <h5>
        Step 1: Owner should register Ingredient Suppliers, Pharmaceutical Labs,
        Wholesalers and Pharmacies
      </h5>
      <h6>(Note: This is a one time step. Skip to step 2 if already done)</h6>
      <button
        onClick={redirect_to_roles}
        className="btn btn-outline-primary btn-sm"
      >
        Register
      </button>
      <br />
      <h5>Step 2: Owner should create a drug batch order</h5>
      <button
        onClick={redirect_to_addmed}
        className="btn btn-outline-primary btn-sm"
      >
        Order Drug Batch
      </button>
      <br />
      <h5>Step 3: Control Pharma Supply Chain</h5>
      <button
        onClick={redirect_to_supply}
        className="btn btn-outline-primary btn-sm"
      >
        Control Supply Chain
      </button>
      <br />
      <hr />
      <br />
      <h5>
        <b>Track</b> the drug batches:
      </h5>
      <button
        onClick={redirect_to_track}
        className="btn btn-outline-primary btn-sm"
      >
        Track Drug Batches
      </button>
    </div>
  );
}

export default Home;
