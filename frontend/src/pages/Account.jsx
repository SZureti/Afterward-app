import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { clearTokens, errorMessage } from "../api";
import Button from "../components/Button";
import TextInput from "../components/TextInput";

const noPasswords = { current_password: "", new_password: "" };

export default function Account() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  // The saved email, used to confirm deleting
  const [savedEmail, setSavedEmail] = useState("");
  const [passwords, setPasswords] = useState(noPasswords);
  const [confirmEmail, setConfirmEmail] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");

  // Load the saved profile when the page opens
  useEffect(() => {
    api
      .get("/users/me/")
      .then(({ data }) => {
        setProfile(data);
        setSavedEmail(data.email);
      })
      .catch(() => setProfileMessage("Your account couldn't be loaded."));
  }, []);

  // Send only the editable fields
  async function saveProfile(event) {
    event.preventDefault();
    setProfileMessage("");
    try {
      const { data } = await api.patch("/users/me/", {
        first_name: profile.first_name,
        last_name: profile.last_name,
        email: profile.email,
      });
      setProfile(data);
      // The delete check uses the saved email, not what is being typed
      setSavedEmail(data.email);
      setProfileMessage("Saved.");
    } catch (err) {
      setProfileMessage(errorMessage(err));
    }
  }

  // The server needs the current password before accepting a new one
  async function changePassword(event) {
    event.preventDefault();
    setPasswordMessage("");
    try {
      await api.post("/users/me/password/", passwords);
      // The server signs out every session, so log in again
      clearTokens();
      navigate("/login");
    } catch (err) {
      setPasswordMessage(errorMessage(err));
    }
  }

  // Removes the account and all of its meals, foods and symptoms
  async function deleteAccount(event) {
    event.preventDefault();
    setDeleteMessage("");
    try {
      await api.delete("/users/me/");
      clearTokens();
      navigate("/");
    } catch (err) {
      setDeleteMessage(errorMessage(err));
    }
  }

  // The hooks above must all run before this early return
  if (!profile) return <p>{profileMessage || "Loading…"}</p>;

  function editProfile(event) {
    setProfile({ ...profile, [event.target.name]: event.target.value });
  }

  function editPasswords(event) {
    setPasswords({ ...passwords, [event.target.name]: event.target.value });
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="font-display text-3xl font-semibold">Account</h1>

      <form onSubmit={saveProfile} className="card space-y-4">
        <TextInput
          label="First name"
          name="first_name"
          value={profile.first_name}
          onChange={editProfile}
        />
        <TextInput
          label="Last name"
          name="last_name"
          value={profile.last_name}
          onChange={editProfile}
        />
        <TextInput
          label="Email"
          type="email"
          name="email"
          value={profile.email}
          onChange={editProfile}
          required
        />
        {profileMessage && <p role="status">{profileMessage}</p>}
        <Button>Save profile</Button>
      </form>

      <form onSubmit={changePassword} className="card space-y-4">
        <h2 className="font-display text-xl font-semibold">Change password</h2>
        <TextInput
          label="Current password"
          type="password"
          name="current_password"
          value={passwords.current_password}
          onChange={editPasswords}
          required
        />
        <TextInput
          label="New password"
          type="password"
          name="new_password"
          value={passwords.new_password}
          onChange={editPasswords}
          required
        />
        {passwordMessage && <p role="alert">{passwordMessage}</p>}
        <Button>Change password</Button>
      </form>

      <form onSubmit={deleteAccount} className="card space-y-4">
        <h2 className="font-display text-xl font-semibold">Delete account</h2>
        <p>
          This removes the account and every meal, food and symptom in it. It
          cannot be undone.
        </p>
        <TextInput
          label={`Type ${savedEmail} to confirm`}
          value={confirmEmail}
          onChange={(e) => setConfirmEmail(e.target.value)}
        />
        {deleteMessage && <p role="alert">{deleteMessage}</p>}
        <Button disabled={confirmEmail !== savedEmail}>Delete account</Button>
      </form>
    </div>
  );
}
