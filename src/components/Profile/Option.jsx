import React from "react";
import { Typography } from "@material-tailwind/react";
import { Link } from "react-router-dom";

const Option = ({ icon, title, description, link }) => {
  return (
    <Link
      to={link}
      className="flex items-center justify-between bg-white p-4 rounded-lg shadow hover:shadow-lg transition"
    >
      <div className="flex items-center space-x-4">
        <div className="text-3xl">{icon}</div>
        <div>
          <Typography variant="h6" className="text-gray-900">
            {title}
          </Typography>
          <Typography variant="small" className="text-gray-500">
            {description}
          </Typography>
        </div>
      </div>
      <div className="text-gray-400">&gt;</div>
    </Link>
  );
};

export default Option;
