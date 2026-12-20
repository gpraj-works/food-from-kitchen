import React, { useState } from 'react';
import { motion } from 'framer-motion';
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
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [fields, setFields] = useState(false);
  const [alertStatus, setAlertStatus] = useState("danger");
  const [msg, setMsg] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  // eslint-disable-next-line
  const [{ foodItems }, dispatch] = useStateValue();

  const MAX_IMAGE_DATA_URL_LENGTH = 200000; // ~150 KB raw, safely under Firestore's 1 MB doc limit

  const compressImageToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read selected file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid or unsupported image file."));
        img.onload = () => {
          const maxDimension = 500;
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            const scale = Math.min(maxDimension / width, maxDimension / height);
            width = Math.max(1, Math.round(width * scale));
            height = Math.max(1, Math.round(height * scale));
          }

          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas compression is unavailable in this browser."));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);

          // Prefer WebP (keeps transparency & smaller size); fallback to JPEG if unsupported
          const qualities = [0.78, 0.62, 0.48, 0.35];
          let bestDataUrl = "";
          for (const q of qualities) {
            let candidate = canvas.toDataURL("image/webp", q);
            if (!candidate.startsWith("data:image/webp")) {
              ctx.globalCompositeOperation = "destination-over";
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, width, height);
              ctx.globalCompositeOperation = "source-over";
              candidate = canvas.toDataURL("image/jpeg", q);
            }
            bestDataUrl = candidate;
            if (candidate.length <= MAX_IMAGE_DATA_URL_LENGTH) {
              resolve(candidate);
              return;
            }
          }

          if (bestDataUrl.length <= 350000) {
            resolve(bestDataUrl);
            return;
          }
          reject(new Error("Image is still too large after compression. Try a smaller image or paste a URL."));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

  const uploadImage = async (e) => {
    const imageFile = e.target.files?.[0];
    e.target.value = "";
    if (!imageFile) return;

    if (!imageFile.type.startsWith("image/")) {
      setFields(true);
      setMsg("Please select a valid image file.");
      setAlertStatus("danger");
      setTimeout(() => setFields(false), 4000);
      return;
    }

    setIsLoading(true);
    try {
      const dataUrl = await compressImageToDataUrl(imageFile);
      const approxKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
      setImageAsset(dataUrl);
      setImageUrlInput("");
      setIsLoading(false);
      setFields(true);
      setMsg(`Image ready (${approxKb} KB)`);
      setAlertStatus("success");
      setTimeout(() => {
        setFields(false);
      }, 4000);
    } catch (error) {
      console.error("Image compression error:", error);
      setIsLoading(false);
      setFields(true);
      setMsg(error.message || "Error processing image. Try another file or paste a URL.");
      setAlertStatus("danger");
      setTimeout(() => {
        setFields(false);
      }, 5000);
    }
  };

  const deleteImage = () => {
    setImageAsset(null);
    setImageUrlInput("");
    setFields(true);
    setMsg("Image removed");
    setAlertStatus("success");
    setTimeout(() => {
      setFields(false);
    }, 3000);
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
      console.error("Save item error:", error);
      setFields(true);
      setMsg(`Error while saving (${error.code || "unknown"}): ${error.message || "Try Again"}`);
      setAlertStatus('danger');
      setTimeout(() => {
        setFields(false);
        setIsLoading(false);
      }, 5000);
    }
  }

  const clearData = () => {
    setTitle("");
    setImageAsset(null);
    setImageUrlInput("");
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
        <div className="w-full py-2 border-b border-gray-300 flex items-center gap-2">
          <input
            type="url"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="Or paste an image URL (https://...)"
            className="w-full h-full text-sm bg-transparent outline-none border-none placeholder:text-gray-400 text-textColor"
          />
          <button
            type="button"
            onClick={() => {
              const trimmed = imageUrlInput.trim();
              if (trimmed) setImageAsset(trimmed);
            }}
            className="px-3 py-1 text-sm bg-gray-200 hover:bg-gray-300 rounded-md text-textColor whitespace-nowrap cursor-pointer"
          >
            Use URL
          </button>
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