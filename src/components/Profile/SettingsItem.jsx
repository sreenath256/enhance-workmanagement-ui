import React from "react";
import { Typography } from "@material-tailwind/react";
import { Link } from "react-router-dom";

const SettingItem = ({ title, value, link }) => {
  return (
    <Link
      to={link}
      className="flex items-center justify-between bg-white p-4 rounded-lg shadow hover:shadow-lg transition"
    >
      <Typography variant="body1" className="text-gray-900">
        {title}
      </Typography>
      <Typography variant="small" className="text-gray-500">
        {value || " "}
      </Typography>
    </Link>
  );
};

export default SettingItem;
