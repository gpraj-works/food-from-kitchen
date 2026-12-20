import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { storage } from '../firebase.config';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { ProductCategories } from "../utils/data";
import { MdFastfood } from 'react-icons/md';
import Loader from './Loader';
import { AiOutlineCloudUpload, AiOutlineDelete } from 'react-icons/ai';
import { MdOutlineFoodBank, MdOutlineAttachMoney } from 'react-icons/md';
import { getAllFoodItems, saveItem } from '../utils/firebaseFunctions';
import { useStateValue } from '../context/StateProvider';
import { actionType } from '../context/reducer';

const CreateContainer = () => {
  const [title, setTitle] = useState("");
  const [calories, setCalories] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [imageAsset, setImageAsset] = useState(null);
  const [fields, setFields] = useState(false);
  const [alertStatus, setAlertStatus] = useState("danger");
  const [msg, setMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  // eslint-disable-next-line
  const [{ foodItems }, dispatch] = useStateValue();

  const uploadImage = (e) => {
    const imageFile = e.target.files?.[0];
    if (!imageFile) return;

    setIsLoading(true);
    const storageRef = ref(storage, `Images/${Date.now()}-${imageFile.name}`);
    const uploadTask = uploadBytesResumable(storageRef, imageFile);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        // eslint-disable-next-line
        const uploadProgress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
      },
      (error) => {
        console.error("Image upload error:", error);
        setIsLoading(false);
        setFields(true);
        setMsg(`Error while uploading (${error.code || "unknown"}): Try Again`);
        setAlertStatus('danger');
        setTimeout(() => {
          setFields(false);
        }, 4000);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref)
          .then((downloadURL) => {
            setImageAsset(downloadURL);
            setIsLoading(false);
            setFields(true);
            setMsg("Image uploaded successfully");
            setAlertStatus("success");
            setTimeout(() => {
              setFields(false);
            }, 4000);
          })
          .catch((error) => {
            console.error("Failed to get download URL:", error);
            setIsLoading(false);
            setFields(true);
            setMsg(`Failed to load uploaded image (${error.code || "unknown"})`);
            setAlertStatus("danger");
            setTimeout(() => {
              setFields(false);
            }, 4000);
          });
      }
    );
    e.target.value = "";
  };

  const deleteImage = () => {
    setIsLoading(true);
    const deleteRef = ref(storage, imageAsset);
    deleteObject(deleteRef)
      .then(() => {
        setImageAsset(null);
        setIsLoading(false);
        setFields(true);
        setMsg("Image deleted successfully");
        setAlertStatus("success");
        setTimeout(() => {
          setFields(false);
        }, 4000);
      })
      .catch((error) => {
        console.error("Failed to delete image:", error);
        setIsLoading(false);
        setFields(true);
        setMsg(`Error deleting image (${error.code || "unknown"})`);
        setAlertStatus("danger");
        setTimeout(() => {
          setFields(false);
        }, 4000);
      });
  };
  const saveDetails = async () => {
    setIsLoading(true);
    try {
      if (!title || !category || !imageAsset || !calories || !price) {
        setFields(true);
        setMsg('Please fill all fields');
        setAlertStatus('danger');
        setTimeout(() => {
          setFields(false);
          setIsLoading(false);
        }, 4000);
        return;
      } else {
        const data = {
          id: `${Date.now()}`,
          title: title,
          imageURL: imageAsset,
          category: category,
          calories: calories,
          qty: 1,
          price: price
        }

        await saveItem(data);
        setIsLoading(false);
        setFields(true);
        setMsg("Added successfully");
        clearData();
        setAlertStatus("success");
        setTimeout(() => {
          setFields(false);
        }, 4000);
        await fetchData();
      }
    } catch (error) {
      console.log(error);
      setFields(true);
      setMsg('Error while uploading : Try Again');
      setAlertStatus('danger');
      setTimeout(() => {
        setFields(false);
        setIsLoading(false);
      }, 4000);
    }
  }

  const clearData = () => {
    setTitle("");
    setImageAsset(null);
    setCategory("");
    setPrice("");
    setCalories("");
  }

  const fetchData = async () => {
    await getAllFoodItems().then(data => {
      dispatch({
        type: actionType.SET_FOOD_ITEMS,
        foodItems: data
      })
    })
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center">
      <div className="w-[90%] xxl:w-[60%] md:w-[75%] border border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center gap-4 bg-white">
        {fields && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`w-full p-2 rounded-lg text-center text-lg font-semibold ${alertStatus === "danger"
              ? "bg-red-400 text-red-800"
              : "bg-emerald-400 text-emerald-800"
              }`}
          >
            {msg}
          </motion.p>
        )}
        <div className="w-full py-2 border-b border-gray-300 flex items-center gap-2">
          <MdFastfood className="text-xl text-gray-700" />
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give me a title..."
            className="w-full h-full text-lg bg-transparent outline-none border-none placeholder:text-gray-400 text-textColor"
          />
        </div>
        <div className="w-full">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="outline-none w-full text-base border-b-1 bg-gray-100 border-gray-200 p-2 rounded-md cursor-pointer"
          >
            <option value="" className="bg-white">
              Select Category
            </option>
            {ProductCategories &&
              ProductCategories.map((item) => (
                <option
                  key={item.id}
                  className="text-base border-0 outline-none capitalize bg-white text-headingColor"
                  value={item.urlParamName}
                >
                  {item.name}
                </option>
              ))}
          </select>
        </div>
        <div className="group flex justify-center items-center flex-col border-2 border-dotted border-gray-300 w-full h-225 md:h-420 cursor-pointer rounded-lg">
          {isLoading ? (<Loader />) : (<React.Fragment>
            {!imageAsset ? (<React.Fragment>
              <label htmlFor="upload" className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                  <AiOutlineCloudUpload className="text-gray-500 text-3xl hover:text-gray-700" />
                  <p className="text-gray-500 hover:text-gray-700">Click here to upload</p>
                </div>
                <input
                  id="upload"
                  type="file"
                  name="uploadimage"
                  accept="image/*"
                  onChange={uploadImage}
                  className="hidden"
                />
              </label></React.Fragment>) : (<React.Fragment>
                <div className="relative h-full w-full flex items-center justify-center p-2">
                  <img src={imageAsset} className="object-contain max-h-full max-w-full" alt="uploaded-img"/>
                  <button type="button" className="absolute bottom-3 right-3 p-3 rounded-full bg-red-500 text-xl cursor-pointer outline-none hover:shadow-md duration-500 transition-all ease-in-out" onClick={deleteImage}>
                    <AiOutlineDelete className="text-white" />
                  </button>
                </div>
              </React.Fragment>)}
          </React.Fragment>)}
        </div>
        <div className="w-full flex flex-col md:flex-row items-center gap-3">
          <div className="w-full py-2 border-b border-gray-300 flex items-center gap-2">
            <MdOutlineFoodBank className="text-xl text-gray-700" />
            <input type="text" required value={calories} onChange={(e) => setCalories(e.target.value)} placeholder='Calories' className='w-full h-full text-lg bg-transparent outline-none border-none placeholder:text-gray-400' />
          </div>
          <div className="w-full py-2 border-b border-gray-300 flex items-center gap-2">
            <MdOutlineAttachMoney className="text-xl text-gray-700" />
            <input type="text" required value={price} onChange={(e) => setPrice(e.target.value)} placeholder='Price' className='w-full h-full text-lg bg-transparent outline-none border-none placeholder:text-gray-400' />
          </div>
        </div>
        <div className='flex items-center w-full'>
          <button type='button' className='ml-0 md:ml-auto w-full md:w-auto border-none outline-none bg-emerald-500 px-12 py-2 rounded-lg text-lg text-white font-semibold cursor-pointer hover:bg-emerald-600 transition-all' onClick={saveDetails}>Add product</button>
        </div>
      </div>
    </div>
  )
}

export default CreateContainer;