import React, { useEffect, useState } from 'react';
import Modal from 'react-modal';
// import api from '../utils/api';
import dayjs from 'dayjs';

Modal.setAppElement('#root');

const SubtaskModal = ({ clientId, date, onClose, refresh }) => {
  const [subtasks, setSubtasks] = useState([]);
  const [selectedSubtasks, setSelectedSubtasks] = useState([]);

//   useEffect(() => {
//     api.get(`/clients/${clientId}/subtasks`).then(res => setSubtasks(res.data));
//   }, [clientId]);

  const handleSubmit = async () => {
    await api.post('/schedules', {
      clientId,
      date,
      subtasks: selectedSubtasks
    });
    refresh();
    onClose();
  };

  const toggleSubtask = (id) => {
    if (selectedSubtasks.includes(id)) {
      setSelectedSubtasks(selectedSubtasks.filter(sid => sid !== id));
    } else {
      setSelectedSubtasks([...selectedSubtasks, id]);
    }
  };

  return (
    <Modal
      isOpen={true}
      onRequestClose={onClose}
      contentLabel="Select Subtasks"
      className="bg-white p-6 max-w-lg mx-auto rounded shadow"
      overlayClassName="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center"
    >
      <h2 className="text-lg font-bold mb-4">
        Assign Subtasks – {dayjs(date).format('MMMM D, YYYY')}
      </h2>

      <div className="space-y-2 max-h-60 overflow-y-auto">
        {subtasks.map(st => (
          <label key={st._id} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedSubtasks.includes(st._id)}
              onChange={() => toggleSubtask(st._id)}
            />
            {st.name}
          </label>
        ))}
      </div>

      <div className="mt-6 flex justify-end gap-4">
        <button className="px-4 py-2 bg-gray-200 rounded" onClick={onClose}>Cancel</button>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={handleSubmit}>
          Save
        </button>
      </div>
    </Modal>
  );
};

export default SubtaskModal;
