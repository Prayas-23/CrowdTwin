import React, { useContext } from "react";
import { assets } from "../assets/assets";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const GenerateBtn = () => {
  const { user, setShowLogin } = useContext(AppContext);
  const navigate = useNavigate();

  const onClickHandler = () => {
    if (user) {
      navigate("/result1"); // Can be replaced with "/dashboard" or something similar if needed
    } else {
      setShowLogin(true);
    }
  };

  return (
    <motion.div
      className="pb-16 text-center"
      initial={{ opacity: 0.2, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
      viewport={{ once: true }}
    >
      <h1 className="text-2xl md:text-4xl lg:text-4xl mt-4 font-semibold text-neutral-800 py-6 md:py-16">
        Try it now – Simulate Crowd Movement at Mahakumbh
      </h1>
      <button
        onClick={onClickHandler}
        className="inline-flex items-center gap-2 px-12 py-3 rounded-full bg-black text-white m-auto hover:scale-105 transition-all duration-500"
      >
        Experience Monitoring
        <img src={assets.star_group} alt="monitoring-icon" className="h-6" />
      </button>
    </motion.div>
  );
};

export default GenerateBtn;
