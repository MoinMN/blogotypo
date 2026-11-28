"use client";

import { useState } from "react";
import Form from "react-bootstrap/Form";
import 'bootstrap/dist/css/bootstrap.min.css';
import { updateProfileImage } from "@actions/user/updateProfileImage";

const ProfileImage = ({ imageSrc }) => {
  const [image, setImage] = useState(imageSrc);

  const onChange = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      const result = await updateProfileImage(file);

      if (!result.success) {
        throw new Error(result.msg);
      }

      setImage(result.image);
    } catch (error) {
      console.error("Profile image update error:", error);
      alert(error.message || "Failed to update profile image!");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  return (
    <>
      <div className="">
        <img
          src={image}
          alt="User Profile"
          width={200}
          className="rounded-xl shadow-md mb-3"
        />

        <Form.Group controlId="profile">
          <Form.Control
            type="file"
            name="profileImage"
            accept=".png, .jpg, .jpeg, .ico"
            onChange={onChange}
          />
        </Form.Group>
      </div>
    </>
  );
};

export default ProfileImage;
