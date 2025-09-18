import { BiPlus, BiSearchAlt2, BiFilterAlt, BiSort, BiChevronUp, BiChevronDown } from "react-icons/bi";
import {
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  Typography,
} from "@material-tailwind/react";
import { useEffect, useState } from "react";
import {
  allProjectsAtom,
  currentProjectNameAtom,
} from "../recoil/atoms/projectAtoms";
import { useRecoilState, useRecoilValue, useSetRecoilState } from "recoil";
import {
  getAllProjects,
  getSingleProjectIndividual,
} from "../api/apiConnections/projectConnections";
import { FormComponent } from "../components/Home/FormComponent";
import { SingleProject } from "../components/Home/SingleProject";
import {
  cloneAProject,
  removeAProject,
} from "../api/apiConnections/adminConnections";
import { toast } from "react-toastify";
import { liveUpdationAddRemoveProjectAtom } from "../recoil/atoms/liveUpdationAtoms";
import { userDataAtom } from "../recoil/atoms/userAtoms";
import baseURL from "../api/baseURL";
import { useNavigate } from "react-router-dom";
import { Mainlogo } from "../../src/assets";

const Home = () => {
  const user = useRecoilValue(userDataAtom);
  const [projects, setProjects] = useRecoilState(allProjectsAtom);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [openRemoveOrCloneConfirmModal, setOpenRemoveOrCloneConfirmModal] = useState(false);
  const [currentProject, setCurrentProject] = useState({ _id: "", name: "" });
  const [isCloneable, setIsCloneable] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [showYearDropdown, setShowYearDropdown] = useState(false);


  const toggleYearDropdown = () => setShowYearDropdown(!showYearDropdown);

  const handleYearSelect = (year) => {
    setSelectedYear(year);
    setShowYearDropdown(false);
  };



  const navigate = useNavigate();
  const setProjectName = useSetRecoilState(currentProjectNameAtom);

  // Live Updations
  const setLiveUpdationAddRemoveProject = useSetRecoilState(
    liveUpdationAddRemoveProjectAtom
  );

  const getProjects = async () => {
    const response = await getAllProjects();

    if (response?.status) {
      setProjects(response.data);
    }
  };

  useEffect(() => {
    getProjects();
  }, []);

  const formHandler = () => {
    if (currentProject?.name) {
      setCurrentProject({ _id: "", name: "" });
    }
    setIsFormOpen(!isFormOpen);
  };

  const removeOrCloneProjectHandler = () =>
    setOpenRemoveOrCloneConfirmModal((previous) => !previous);

  const projectUpdationHandler = (type, projectData) => {
    setCurrentProject(projectData);
    if (type === "edit") {
      formHandler();
    } else if (type === "remove") {
      setIsCloneable(false);
      removeOrCloneProjectHandler();
    } else if (type === "clone") {
      setIsCloneable(true);
      removeOrCloneProjectHandler();
    }
  };

  const removeOrCloneProject = async () => {
    removeOrCloneProjectHandler();
    if (isCloneable) {
      const response = await cloneAProject(
        currentProject._id,
        currentProject.name
      );
      if (response?.status) {
        setProjects((previous) => [response.data, ...previous]);
        setLiveUpdationAddRemoveProject({
          project: response.data,
          isAdded: true,
          notification: {
            ...response.notification,
            assignerName: user.userName,
            assignerImg: user.profilePhotoURL,
          },
        });
        toast.success("Project Cloned");
      } else {
        toast.error("Project cloning failed");
      }
    } else {
      const response = await removeAProject(
        currentProject._id,
        currentProject.name
      );
      if (response?.status) {
        setProjects((previous) =>
          previous.filter((project) => project._id !== currentProject._id)
        );
        setLiveUpdationAddRemoveProject({
          project: { _id: currentProject._id },
          isAdded: false,
          notification: {
            ...response.notification,
            assignerName: user.userName,
            assignerImg: user.profilePhotoURL,
          },
        });
        toast.success("Project removed");
      } else {
        toast.error("Project removal failed");
      }
    }
  };

  const navigation = (navigatePath, project) => {

    navigate(`${navigatePath}`, {
      state: { id: project._id, name: project.name },
    });
    setProjectName(project.name);
  };

  // Helper function to group projects by year
  const groupProjectsByYear = (projects) => {
    return projects.reduce((acc, project) => {
      const year = new Date(project.createdAt).getFullYear(); // Extract year from createdAt
      if (!acc[year]) acc[year] = []; // Initialize an array for the year if not present
      acc[year].push(project); // Add the project to the corresponding year group
      return acc;
    }, {});
  };

  const projectsByYear = groupProjectsByYear(projects);


  const availableYears = Object.keys(projectsByYear).sort((a, b) => b - a);

  console.log("Available Years:", availableYears);


  return (
    <div className=" overflow-y-auto overflow-x-hidden px-5 md:p-10 w-full h-[calc(100vh)] bg-gray-100 ">
      <div className="overflow-y-hidden pt-16">
        {/* Dashboard Content */}
        <div className="text-black">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p>Welcome to your DoStudio Work Management!</p>
        </div>
        <div className="mt-2 flex gap-2 h-8">
          <Button
            onClick={formHandler}
            className="capitalize flex items-center gap-1 transition py-1 px-2 rounded outline-none"
          >
            <p className="hidden md:block">Add Project</p>
            <BiPlus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Year Selector */}
      <div className="relative my-4">
        <div
          className="flex items-center gap-2 cursor-pointer w-fit"
          onClick={toggleYearDropdown}
        >
          <h2 className="text-2xl font-semibold text-black">
            {selectedYear}
          </h2>
          {showYearDropdown ? (
            <BiChevronUp className="w-5 h-5 text-black" />
          ) : (
            <BiChevronDown className="w-5 h-5 text-black" />
          )}
        </div>

        {showYearDropdown && (
          <div className="absolute top-full left-0 z-50 mt-1 bg-gray-100 rounded-md shadow-lg w-32 max-h-60 overflow-y-auto">
            {availableYears.map((year) => (
              <div
                key={year}
                className={`px-4 py-2 cursor-pointer hover:bg-gray-200 ${year === selectedYear ? 'bg-maingreen' : ''
                  }`}
                onClick={() => handleYearSelect(year)}
              >
                {year}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Projects Grid */}
      <div className="my-2 overflow-hidden projectscl">
        <div className="pb-3 gap-4">
          {projectsByYear[selectedYear] && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 bg-white rounded-2xl border-[1px] border-gray-200 p-2 shadow-md">
              {projectsByYear[selectedYear].map((project) => (
                <SingleProject
                  key={project._id}
                  project={project}
                  projectUpdationHandler={projectUpdationHandler}
                  navigatePath="/projects"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Project Form */}
      <Dialog size="xs" open={isFormOpen} handler={formHandler}>
        <FormComponent
          user={user}
          formHandler={formHandler}
          currentProject={currentProject}
        />
      </Dialog>

      <Dialog
        open={openRemoveOrCloneConfirmModal}
        handler={removeOrCloneProjectHandler}
        size="xs"
        className="outline-none text-center"
      >
        <DialogBody>
          <Typography variant="h4" className="pt-4 px-8">
            {`Are you sure want to ${isCloneable ? "clone" : "remove"
              } the project ?`}
          </Typography>
        </DialogBody>
        <DialogFooter className="mx-auto text-center flex justify-center items-center gap-4">
          <Button
            onClick={removeOrCloneProject}
            color={isCloneable ? "blue" : "red"}
            className="w-24 py-2"
          >
            Yes
          </Button>
          <Button
            onClick={removeOrCloneProjectHandler}
            color="black"
            className="w-24 py-2"
          >
            Cancel
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
};

export default Home;
