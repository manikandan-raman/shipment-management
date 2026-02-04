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
    watch,
    setValue,
    formState: { errors },
  } = useForm<ShipmentType>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: {
      shipmentNumber: "",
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
          quantity: 1,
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

  // Watch routes to populate the route dropdown in materials
  const watchedRoutes = watch("routes");
  // Watch materials to get current source/destination values for the route dropdown
  const watchedMaterials = watch("material");

  // Handle route selection for a material - splits "source - destination" and sets both fields
  const handleRouteSelection = (index: number, value: string) => {
    if (value === "") {
      setValue(`material.${index}.source`, "");
      setValue(`material.${index}.destination`, "");
    } else {
      const [source, destination] = value.split(" - ");
      setValue(`material.${index}.source`, source || "");
      setValue(`material.${index}.destination`, destination || "");
    }
  };

  // Get valid routes (both source and destination filled)
  const validRoutes = (watchedRoutes || []).filter(
    (r) => r.source && r.destination,
  );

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
      // Map materials to ensure proper structure and filter out empty entries
      const materials = (shipmentData.material ?? [])
        .filter(
          (m: { materialId?: number; quantity?: number }) =>
            m.materialId && m.materialId !== 0,
        )
        .map(
          (m: {
            materialId: number;
            source?: string;
            destination?: string;
            weight?: string;
            volume?: string;
            quantity?: number;
          }) => ({
            materialId: m.materialId,
            source: m.source ?? "",
            destination: m.destination ?? "",
            weight: m.weight ?? "",
            volume: m.volume ?? "",
            quantity: m.quantity ?? 1,
          }),
        );

      reset({
        shipmentNumber: shipmentData.shipmentNumber ?? "",
        transportationId: shipmentData.transportationId,
        vehicleTypeId: shipmentData.vehicleTypeId,
        routes: shipmentData.routes?.length
          ? shipmentData.routes
          : [{ source: "", destination: "" }],
        material: materials.length > 0 ? materials : [],
      });
    }
  }, [shipmentData, reset]);

  const clearEmptyMaterials = (data: ShipmentType) => {
    return {
      ...data,
      material: data.material.filter(
        (m) => m.materialId !== 0 && m.quantity > 0,
      ),
      routes: data.routes.filter(
        (r) => r.source !== "" && r.destination !== "",
      ),
    };
  };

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
    const clearedData = clearEmptyMaterials(data);
    if (isEditMode) {
      updateMutation.mutate(clearedData);
    } else {
      createMutation.mutate(clearedData);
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
        <div className="w-1/3">
          <label
            htmlFor="gstNo"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Shipment Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="gstNo"
            {...register("shipmentNumber")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900"
            placeholder="Enter Shipment number"
          />
          {errors.shipmentNumber && (
            <p className="mt-1 text-sm text-red-600">
              {errors.shipmentNumber.message}
            </p>
          )}
        </div>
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
                  <label
                    htmlFor="source"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Source
                  </label>
                  <input
                    id="source"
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
                  <label
                    htmlFor="destination"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Destination
                  </label>
                  <input
                    id="destination"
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
                  quantity: 1,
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
                    <label
                      htmlFor="material"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Material
                    </label>
                    <select
                      {...register(`material.${index}.materialId`, {
                        valueAsNumber: true,
                      })}
                      className={selectClass}
                      id="material"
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
                    <label
                      htmlFor="weight"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Weight
                    </label>
                    <input
                      id="weight"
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
                    <label
                      htmlFor="volume"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Volume
                    </label>
                    <input
                      id="volume"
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
                    <label
                      htmlFor="quantity"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Quantity
                    </label>
                    <input
                      id="quantity"
                      type="text"
                      {...register(`material.${index}.quantity`, {
                        valueAsNumber: true,
                      })}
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
                    <label
                      htmlFor={`material-route-${index}`}
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Route
                    </label>
                    <select
                      id={`material-route-${index}`}
                      className={selectClass}
                      value={
                        watchedMaterials?.[index]?.source && watchedMaterials?.[index]?.destination
                          ? `${watchedMaterials[index].source} - ${watchedMaterials[index].destination}`
                          : ""
                      }
                      onChange={(e) =>
                        handleRouteSelection(index, e.target.value)
                      }
                    >
                      <option value="">Select Route</option>
                      {validRoutes.map((route, routeIndex) => (
                        <option
                          key={routeIndex}
                          value={`${route.source} - ${route.destination}`}
                        >
                          {route.source} - {route.destination}
                        </option>
                      ))}
                    </select>
                    {(errors.material?.[index]?.source ||
                      errors.material?.[index]?.destination) && (
                      <p className="mt-1 text-sm text-red-600">
                        Please select a route
                      </p>
                    )}
                    {/* Hidden inputs to maintain form values */}
                    <input
                      type="hidden"
                      {...register(`material.${index}.source`)}
                    />
                    <input
                      type="hidden"
                      {...register(`material.${index}.destination`)}
                    />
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
