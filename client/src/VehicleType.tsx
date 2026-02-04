import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  vehicleTypeSchema,
  type VehicleTypeFormValue,
} from "./schema/vehicle-type.schema";
import { toast } from "react-toastify";

export const VehicleType: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEditMode = Boolean(id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VehicleTypeFormValue>({
    resolver: zodResolver(vehicleTypeSchema),
    defaultValues: {
      name: "",
      weightInKg: "",
      volumeInCft: "",
    },
  });

  const { data: vehicleTypeData, isLoading: isLoadingVehicleType } = useQuery({
    queryKey: ["vehicleType", id],
    queryFn: async () => {
      const response = await axios.get(
        `http://localhost:5002/vehicle-types/${id}`,
      );
      return response.data;
    },
    enabled: isEditMode,
  });

  useEffect(() => {
    if (vehicleTypeData) {
      reset({
        name: vehicleTypeData.name,
        weightInKg: String(vehicleTypeData.weightInKg),
        volumeInCft: String(vehicleTypeData.volumeInCft),
      });
    }
  }, [vehicleTypeData, reset]);

  const createMutation = useMutation({
    mutationFn: async (data: VehicleTypeFormValue) => {
      const response = await axios.post(
        "http://localhost:5002/vehicle-types",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Vehicle Type added successfully");
      queryClient.invalidateQueries({ queryKey: ["vehicleTypes"] });
      navigate("/vehicle-type");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: VehicleTypeFormValue) => {
      const response = await axios.patch(
        `http://localhost:5002/vehicle-types/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Vehicle Type udpated successfully");
      queryClient.invalidateQueries({ queryKey: ["vehicleTypes"] });
      navigate("/vehicle-type");
    },
    onError: () => {
      toast.success("Something went wrong");
    },
  });

  const onSubmit: SubmitHandler<VehicleTypeFormValue> = (data) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  if (isEditMode && isLoadingVehicleType) {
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
            placeholder="Enter vehicle type name"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="weightInKg"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Weight (kg) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="weightInKg"
            {...register("weightInKg")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter weight in kg"
          />
          {errors.weightInKg && (
            <p className="mt-1 text-sm text-red-600">
              {errors.weightInKg.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="volumeInCft"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Volume (cft) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="volumeInCft"
            {...register("volumeInCft")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter volume in cubic feet"
          />
          {errors.volumeInCft && (
            <p className="mt-1 text-sm text-red-600">
              {errors.volumeInCft.message}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/vehicle-type")}
            className="flex-1 py-2 px-4 border border-gray-300  text-sm font-medium rounded-md hover:bg-gray-50"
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
