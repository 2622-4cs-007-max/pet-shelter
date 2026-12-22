import express from "express";
import { supabase } from "../db.js";
import { validatePet, toDatabaseFields, toApiPet } from "../validate.js";

const router = express.Router();

// GET /api/pets/stats
// Keep this route BEFORE /:id so "stats" is not treated as an ID.
router.get("/stats", async (req, res) => {
  const { data, error } = await supabase
    .from("pets")
    .select("status");

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  const total = data.length;
  const available = data.filter((pet) => pet.status === "Available").length;
  const adopted = data.filter((pet) => pet.status === "Adopted").length;

  res.status(200).json({ total, available, adopted });
});

// GET /api/pets?species=Cat&status=Available
router.get("/", async (req, res) => {
  let query = supabase.from("pets").select("*");

  if (req.query.species) query = query.eq("species", req.query.species);
  if (req.query.status) query = query.eq("status", req.query.status);

  const { data, error } = await query.order("id", { ascending: true });

  if (error) return res.status(500).json({ message: error.message });

  res.status(200).json(data.map(toApiPet));
});

// POST /api/pets
router.post("/", async (req, res) => {
  const validation = validatePet(req.body);

  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const newPet = toDatabaseFields(req.body);

  const { data, error } = await supabase
    .from("pets")
    .insert([newPet])
    .select()
    .single();

  if (error) return res.status(500).json({ message: error.message });

  res.status(201).json(toApiPet(data));
});

// PATCH /api/pets/:id
router.patch("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ message: "Pet not found" });
  }

  const validation = validatePet(req.body, true);

  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const updates = toDatabaseFields(req.body);

  const { data, error } = await supabase
    .from("pets")
    .update(updates)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) return res.status(500).json({ message: error.message });
  if (!data) return res.status(404).json({ message: "Pet not found" });

  res.status(200).json(toApiPet(data));
});

// GET /api/pets/:id
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ message: "Pet not found" });
  }

  const { data, error } = await supabase
    .from("pets")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return res.status(500).json({ message: error.message });
  if (!data) return res.status(404).json({ message: "Pet not found" });

  res.status(200).json(toApiPet(data));
});

// DELETE /api/pets/:id
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(404).json({ message: "Pet not found" });
  }

  const { data, error } = await supabase
    .from("pets")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) return res.status(500).json({ message: error.message });
  if (!data) return res.status(404).json({ message: "Pet not found" });

  res.status(200).json({ message: "Pet deleted successfully", pet: toApiPet(data) });
});

export default router;