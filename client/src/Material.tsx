import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  materialSchema,
  type MaterialFormValue,
} from "./schema/material.schema";
import { toast } from "react-toastify";

export const Material: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEditMode = Boolean(id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MaterialFormValue>({
    resolver: zodResolver(materialSchema),
    defaultValues: {
      name: "",
      description: null,
      category: "",
    },
  });

  const { data: materialData, isLoading: isLoadingMaterial } = useQuery({
    queryKey: ["material", id],
    queryFn: async () => {
      const response = await axios.get(`http://localhost:5002/materials/${id}`);
      return response.data;
    },
    enabled: isEditMode,
  });

  useEffect(() => {
    if (materialData) {
      reset({
        name: materialData.name,
        description: materialData.description,
        category: materialData.category,
      });
    }
  }, [materialData, reset]);

  const createMutation = useMutation({
    mutationFn: async (data: MaterialFormValue) => {
      const response = await axios.post(
        "http://localhost:5002/materials",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Material added successfully");
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      navigate("/material");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: MaterialFormValue) => {
      const response = await axios.patch(
        `http://localhost:5002/materials/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Material updated successfully");
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      navigate("/material");
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });

  const onSubmit: SubmitHandler<MaterialFormValue> = (data) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  if (isEditMode && isLoadingMaterial) {
    return <div className="text-gray-600">Loading...</div>;
  }

  return (
    <div className="max-w-md">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            {...register("name")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter material name"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Category <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="category"
            {...register("category")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter category"
          />
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Description
            <span className="text-gray-400 font-normal ml-1">(optional)</span>
          </label>
          <textarea
            id="description"
            {...register("description")}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 resize-none"
            placeholder="Enter description"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/material")}
            className="flex-1 py-2 px-4 border border-gray-300 text-sm font-medium rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 py-2 px-4 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Saving..." : isEditMode ? "Update" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
};
