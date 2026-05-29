import { useState } from "react";
import { sendMessage } from "../api/messagesApi";

function MessageForm({ receiverId, carId }) {

  const [text, setText] = useState("");

  const send = async () => {
    await sendMessage({
      receiver_id: receiverId,
      car_id: carId,
      message_text: text
    });

    alert("Відправлено");
  };

  return (
    <div>
      <textarea onChange={(e) => setText(e.target.value)} />
      <button onClick={send}>Надіслати</button>
    </div>
  );
}

export default MessageForm;