import React from "react";
import { LightYourLantern } from "./landing/LightYourLantern";

export function RecognitionView({ listings = [] }) {
  return (
    <div className="py-10 sm:py-14">
      <LightYourLantern listings={listings} />
    </div>
  );
}

export default RecognitionView;
