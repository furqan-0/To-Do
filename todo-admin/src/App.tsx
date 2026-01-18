import { Edit, Moon, Plus, Search, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from './store/hooks';
import {
  createNote,
  deleteNote,
  fetchNotes,
  updateNote,
  type NoteFormType,
  type NoteType,
} from './features/note/noteSlice';

const App = () => {
  const [drop, setIsDrop] = useState(false);
  const [dropValue, setDropValue] = useState('All');
  const [openModal, setOpenModal] = useState(false);
  // const [nam, setName] = useState("");

  const [editData, setEditData] = useState<NoteType | null>(null);
  const [editDataBool, setEditDataBool] = useState<boolean>(false);
  const dispatch = useAppDispatch();

  const { error, notes } = useAppSelector((state) => state.notes);

  useEffect(() => {
    dispatch(fetchNotes({}));
  }, []);

  const onEdit = (note: NoteType) => {
    setEditData(note);
    setEditDataBool(true);
    setOpenModal(true);
  };
  const closeModal = () => {
    setOpenModal(false);
    setEditDataBool(false);
    setEditData(null);
  };
  const handleSubmit = async (data: NoteFormType) => {
    try {
      if (editDataBool) {
        await dispatch(updateNote({ id: editData?._id, data })).unwrap();
      } else {
        await dispatch(createNote({ name: data.name })).unwrap();
      }

      // Fetch notes only after creation/update
      await dispatch(fetchNotes({}));

      setOpenModal(false);
      setEditData(null);
      setEditDataBool(false);
    } catch (err) {
      console.error(err);
    }
  };

  // if (loading) return <p>Loading...</p>;
  return (
    <div className="">
      <div className="m-auto max-w-1/2 h-full  relative flex flex-col  items-center">
        <div className="flex flex-col justify-center items-center py-5">
          <p className="text-2xl font-bold mb-5">TODO LIST</p>
          {/* Header */}
          <div className="w-full  flex flex-col md:flex-row gap-5 px-5">
            <div className="border-2 rounded border-purple-500 py-1 px-2 focus-within:border-purple-800 flex w-full justify-center">
              <input
                type="text"
                className=" outline-none bg-transparent text-xl w-full placeholder:text-xl placeholder:text-purple-800"
                placeholder="Search Note"
              />
              <Search className="text-purple-800" />
            </div>
            <div className="text-lg w-40 bg-purple-800 rounded text-white flex items-center justify-center px-2 relative">
              <div
                onClick={() => setIsDrop((prev) => !prev)}
                className="flex justify-between w-full items-center"
              >
                <span className="text-sm">{dropValue}</span> <span>%</span>
              </div>
              {drop && (
                <div className="absolute top-full flex flex-col justify-start w-full items-start bg-white text-purple-800 border-2 rounded text-sm border-purple-800">
                  <span
                    onClick={() => {
                      setDropValue('All');
                      setIsDrop(false);
                    }}
                    className="hover:bg-purple-50 w-full px-1 py-0.5"
                  >
                    All
                  </span>
                  <span
                    onClick={() => {
                      setDropValue('Complete');
                      setIsDrop(false);
                    }}
                    className="hover:bg-purple-50 w-full px-1 py-0.5"
                  >
                    Complete
                  </span>
                  <span
                    onClick={() => {
                      setDropValue('InComplete');

                      setIsDrop(false);
                    }}
                    className="hover:bg-purple-50 w-full px-1 py-0.5"
                  >
                    InComplete
                  </span>
                </div>
              )}
            </div>
            <div className="text-lg  bg-purple-800 rounded text-white flex items-center justify-center px-2">
              <Moon />
            </div>
          </div>
        </div>

        {/* <div className="flex flex-col items-center justify-center gap-2">
          <img src="empty.png" alt="not found image" className="mt-5" />
          <p className="text-lg">Empty...</p>
        </div> */}

        {notes &&
          notes.map((note, index) => (
            <div
              key={index}
              className="flex group hover:cursor-pointer justify-between min-w-3/5 border-b-2 border-purple-50 py-4"
            >
              <div className="flex gap-5 justify-center items-center">
                <input title="check" type="checkbox" className="w-6 h-6 border-purple-500 " />
                <p className="text-xl font-semibold">{note.name} </p>
              </div>
              <div className="flex items-center justify-center gap-2 ">
                <Edit
                  onClick={() => onEdit(note)}
                  scale={0.5}
                  size={20}
                  className="text-gray-400 opacity-0 group-hover:opacity-100 transition-all ease-in duration-100"
                />
                <Trash
                  onClick={() => dispatch(deleteNote(note._id))}
                  scale={0.5}
                  size={20}
                  className="text-gray-400 opacity-0 group-hover:opacity-100 transition-all ease-in duration-100"
                />
              </div>
            </div>
          ))}

        <div
          onClick={() => setOpenModal(true)}
          className="text-lg fixed top-[80%] right-[27%] bg-purple-800 rounded-full py-2 text-white flex items-center justify-center px-2"
        >
          <Plus />
        </div>
        <InputModal
          initialValue={editData}
          openModal={openModal}
          mode={editDataBool ? 'Edit Data' : 'Add Todo'}
          closeModal={closeModal}
          handleSubmit={handleSubmit}
        />
        {error && <p>{error}</p>}
      </div>
    </div>
  );
};

interface InputModalType {
  openModal: boolean;
  mode: string;
  closeModal: () => void;
  handleSubmit: (data: NoteFormType) => void;
  initialValue: NoteType | null;
}

const InputModal = ({
  openModal,
  closeModal,
  mode,
  handleSubmit,
  initialValue,
}: InputModalType) => {
  const [name, setName] = useState(initialValue?.name ?? '');

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    handleSubmit({ name });
  };
  if (!openModal) return;
  return (
    <div className="fixed w-full h-full inset-0 bg-black/40 flex justify-center items-center">
      <div className="z-20 w-3/9 h-50 bg-white rounded-xl flex flex-col justify-center items-center px-5 py-2 gap-10">
        <div className="flex flex-col w-full justify-center items-center gap-2">
          <h1 className="text-xl font-bold">{mode}</h1>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full text-gray-500 bg-transparent py-2 px-2 
             border-2 border-purple-500 
             focus:border-purple-300 
             outline-none focus:outline-purple-400
             focus:ring-0
             placeholder:text-lg 
             rounded"
            placeholder="Input your note..."
          />
        </div>

        <div className="flex justify-between w-full items-center">
          <div
            onClick={closeModal}
            className="w-20 hover:cursor-pointer py-1 text-lg hover:-scale-x-105 border border-purple-800 rounded text-purple-800 flex items-center justify-center"
          >
            CANCEL
          </div>
          <button
            type="submit"
            onClick={onSubmit}
            className="w-20 py-1 text-lg  bg-purple-800 hover:cursor-pointer rounded text-white flex items-center justify-center"
          >
            APPLY
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
