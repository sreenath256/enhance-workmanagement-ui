import React from 'react'
import { TbAlertSquareRoundedFilled, TbSquareRoundedCheckFilled } from "react-icons/tb";
import { DatePicker, Space } from "antd";
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';
import { liveUpdationDateAtom } from '../../recoil/atoms/liveUpdationAtoms';
import dayjs from "dayjs";
import { dueDateUpdate } from '../../api/apiConnections/projectConnections';
import { toast } from 'react-toastify';
import { currentProjectAtom, currentProjectCopyAtom } from '../../recoil/atoms/projectAtoms';
import { userDataAtom } from '../../recoil/atoms/userAtoms';


const DueDateCell = ({ task }) => {


    const [selectedProject, setSelectedProject] =
        useRecoilState(currentProjectAtom);
    const [currentProject, setCurrentProject] = useRecoilState(
        currentProjectCopyAtom
    );

    const userData = useRecoilValue(userDataAtom);

    const setLiveUpdationDate = useSetRecoilState(liveUpdationDateAtom);


    const dateChange = (date) => {
        console.log("Task:", task);
        // setSelectedDate(date);
        dueDateChanger(task?.taskId?._id, task._id, date, task);
    };


    const dueDateChanger = async (taskid, subTaskId, date, task) => {
        const dateChangeResponse = await dueDateUpdate(task?.taskId?.projectId, subTaskId, date);
        const updateProject = (selected) =>
            selected.map((task) =>
                task._id === taskid
                    ? {
                        ...task,
                        subTasks: task.subTasks.map((subTasks) =>
                            subTasks._id === subTaskId
                                ? { ...subTasks, dueDate: date }
                                : subTasks
                        ),
                    }
                    : task
            );

        setSelectedProject((previous) => updateProject(previous));
        setCurrentProject((previous) => updateProject(previous));

        setLiveUpdationDate({
            projectId: task?.taskId?.projectId,
            taskId: taskid,
            subTaskId,
            field: "dueDate",
            value: date,
            notification: {
                ...dateChangeResponse.notification,
                assignerName: userData.userName,
                assignerImg: userData.profilePhotoURL,
            },
        });

        if (!dateChangeResponse?.status) {
            toast.error(dateChangeResponse.message);
        }
    };



    return (
        <td className={` text-center w-36`}>
            <div className="flex items-center justify-around mx-auto w-32">
                {task?.dueDate &&
                    (task.status === "posted" || task.status === "done" ? (
                        <TbSquareRoundedCheckFilled className="w-5 h-5 text-green-500" />
                    ) : (
                        <TbAlertSquareRoundedFilled
                            className={`${new Date(task?.dueDate).getTime() < new Date().getTime()
                                ? "text-red-500"
                                : "text-green-500"
                                } w-5 h-5`}
                        />
                    ))}
                <Space direction="vertical">
                    <DatePicker
                        size="small"
                        placeholder=""
                        variant={false}
                        suffixIcon={null}
                        // disabled={!isAccess}
                        onChange={dateChange}
                        allowClear={true}
                        className="bg-transparent w-28"
                        // disabledDate={disabledDate}
                        format="DD-MMM-YYYY"
                        value={task?.dueDate ? dayjs(task?.dueDate) : null} />
                </Space>
            </div>
        </td>

    )
}

export default DueDateCell
