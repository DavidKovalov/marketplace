import { useState } from "react";

function CarForm({ onSubmit }) {

  const [form, setForm] = useState({});

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      onSubmit(form);
    }}>

      <input name="brand" placeholder="Марка" onChange={handleChange} />
      <input name="model" placeholder="Модель" onChange={handleChange} />
      <input name="price" placeholder="Ціна" onChange={handleChange} />

      <button>Зберегти</button>
    </form>
  );
}

export default CarForm;