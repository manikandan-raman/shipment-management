import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray, type SubmitHandler } from "react-hook-form";
import { useNavigate, useParams } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  shipmentSchema,
  type Shipment as ShipmentType,
} from "./schema/shipment.schema";
import { toast } from "react-toastify";

type Transportation = {
  id: number;
  name: string;
};

type VehicleType = {
  id: number;
  name: string;
};

type Material = {
  id: number;
  name: string;
};

export const Shipment: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const isEditMode = Boolean(id);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ShipmentType>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      transportationId: 0,
      vehicleTypeId: 0,
      routes: [{ source: "", destination: "" }],
      material: [
        {
          materialId: 0,
          source: "",
          destination: "",
          weight: "",
          volume: "",
          quantity: 0,
        },
      ],
    },
  });

  const {
    fields: routeFields,
    append: appendRoute,
    remove: removeRoute,
  } = useFieldArray({ control, name: "routes" });

  const {
    fields: materialFields,
    append: appendMaterial,
    remove: removeMaterial,
  } = useFieldArray({ control, name: "material" });

  const { data: transportations = [] } = useQuery<Transportation[]>({
    queryKey: ["transportations"],
    queryFn: async () => {
      const response = await axios.get("http://localhost:5002/transportations");
      return response.data;
    },
  });

  const { data: vehicleTypes = [] } = useQuery<VehicleType[]>({
    queryKey: ["vehicleTypes"],
    queryFn: async () => {
      const response = await axios.get("http://localhost:5002/vehicle-types");
      return response.data;
    },
  });

  const { data: materials = [] } = useQuery<Material[]>({
    queryKey: ["materials"],
    queryFn: async () => {
      const response = await axios.get("http://localhost:5002/materials");
      return response.data;
    },
  });

  const { data: shipmentData, isLoading: isLoadingShipment } = useQuery({
    queryKey: ["shipment", id],
    queryFn: async () => {
      const response = await axios.get(`http://localhost:5002/shipments/${id}`);
      return response.data;
    },
    enabled: isEditMode,
  });

  useEffect(() => {
    if (shipmentData) {
      console.log({ shipmentData });
      reset({
        transportationId: shipmentData.transportationId,
        vehicleTypeId: shipmentData.vehicleTypeId,
        routes: shipmentData.routes?.length
          ? shipmentData.routes
          : [{ source: "", destination: "" }],
        material: shipmentData.material?.length
          ? shipmentData.material
          : [
              {
                materialId: 0,
                source: "",
                destination: "",
                weight: "",
                volume: "",
                quantity: "",
              },
            ],
      });
    }
  }, [shipmentData, reset]);

  // const clearEmptySourceDest = (data: ShipmentType) => {
  //   data = {
  //     ...data,
  //     routes: data.routes.filter(
  //       (d) => d.source !== "" && d.destination !== "",
  //     ),
  //   };
  //   return data;
  // };

  const createMutation = useMutation({
    mutationFn: async (data: ShipmentType) => {
      const response = await axios.post(
        "http://localhost:5002/shipments",
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Shipment added successfully");
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
      navigate("/shipment");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: ShipmentType) => {
      const response = await axios.patch(
        `http://localhost:5002/shipments/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("Material updated successfully");
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
      navigate("/shipment");
    },
    onError: () => {
      toast.error("Something went wrong");
    },
  });

  const onSubmit: SubmitHandler<ShipmentType> = (data) => {
    if (isEditMode) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const inputClass =
    "w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900";
  const selectClass =
    "w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 bg-white";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  if (isEditMode && isLoadingShipment) {
    return <div className="text-gray-600">Loading...</div>;
  }

  return (
    <div className="w-3/4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="transportationId" className={labelClass}>
              Transportation <span className="text-red-500">*</span>
            </label>
            <select
              id="transportationId"
              {...register("transportationId", { valueAsNumber: true })}
              className={selectClass}
            >
              <option value={0}>Select Transportation</option>
              {transportations.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            {errors.transportationId && (
              <p className="mt-1 text-sm text-red-600">
                {errors.transportationId.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="vehicleTypeId" className={labelClass}>
              Vehicle Type <span className="text-red-500">*</span>
            </label>
            <select
              id="vehicleTypeId"
              {...register("vehicleTypeId", { valueAsNumber: true })}
              className={selectClass}
            >
              <option value={0}>Select Vehicle Type</option>
              {vehicleTypes.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            {errors.vehicleTypeId && (
              <p className="mt-1 text-sm text-red-600">
                {errors.vehicleTypeId.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={labelClass}>
              Routes <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() => appendRoute({ source: "", destination: "" })}
              className="text-sm text-white hover:text-gray-700"
            >
              + Add Route
            </button>
          </div>
          {errors.routes?.message && (
            <p className="mb-2 text-sm text-red-600">{errors.routes.message}</p>
          )}
          <div className="space-y-3">
            {routeFields.map((field, index) => (
              <div
                key={field.id}
                className="flex gap-3 items-start p-3 bg-white border border-gray-200 rounded-md"
              >
                <div className="flex-1">
                  <input
                    type="text"
                    {...register(`routes.${index}.source`)}
                    className={inputClass}
                    placeholder="Source"
                  />
                  {errors.routes?.[index]?.source && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.routes[index].source?.message}
                    </p>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    {...register(`routes.${index}.destination`)}
                    className={inputClass}
                    placeholder="Destination"
                  />
                  {errors.routes?.[index]?.destination && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.routes[index].destination?.message}
                    </p>
                  )}
                </div>
                {routeFields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRoute(index)}
                    className="text-gray-400 hover:text-red-600 mt-2"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={labelClass}>
              Materials <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={() =>
                appendMaterial({
                  materialId: 0,
                  source: "",
                  destination: "",
                  weight: "",
                  volume: "",
                  quantity: 0,
                })
              }
              className="text-sm text-white hover:text-gray-700"
            >
              + Add Material
            </button>
          </div>
          {errors.material?.message && (
            <p className="mb-2 text-sm text-red-600">
              {errors.material.message}
            </p>
          )}
          <div className="space-y-3">
            {materialFields.map((field, index) => (
              <div
                key={field.id}
                className="p-3 bg-white border border-gray-200 rounded-md"
              >
                <div className="flex gap-3 items-start">
                  <div className="w-40">
                    <select
                      {...register(`material.${index}.materialId`, {
                        valueAsNumber: true,
                      })}
                      className={selectClass}
                    >
                      <option value={0}>Select Material</option>
                      {materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    {errors.material?.[index]?.materialId && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.material[index].materialId?.message}
                      </p>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      {...register(`material.${index}.weight`)}
                      className={inputClass}
                      placeholder="Weight"
                    />
                    {errors.material?.[index]?.source && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.material[index].weight?.message}
                      </p>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      {...register(`material.${index}.volume`)}
                      className={inputClass}
                      placeholder="Volume"
                    />
                    {errors.material?.[index]?.volume && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.material[index].volume?.message}
                      </p>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      {...register(`material.${index}.quantity`)}
                      className={inputClass}
                      placeholder="Quantity"
                    />
                    {errors.material?.[index]?.quantity && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.material[index].quantity?.message}
                      </p>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      {...register(`material.${index}.source`)}
                      className={inputClass}
                      placeholder="Source"
                    />
                    {errors.material?.[index]?.source && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.material[index].source?.message}
                      </p>
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      {...register(`material.${index}.destination`)}
                      className={inputClass}
                      placeholder="Destination"
                    />
                    {errors.material?.[index]?.destination && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.material[index].destination?.message}
                      </p>
                    )}
                  </div>
                  {materialFields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMaterial(index)}
                      className="text-gray-400 hover:text-red-600 mt-2"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate("/shipment")}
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
