import { describe, expect, it } from "vitest";
import type { BaseColumn } from "@/lib/prospect-columns";
import { exportFields, professionalType, stockRange, vehicleType } from "./export-fields";

describe("export fields for Odoo", () => {
  it("turns the stock into its range", () => {
    expect(stockRange(4)).toBe("Menos de 20");
    expect(stockRange(20)).toBe("Menos de 20");
    expect(stockRange(21)).toBe("De 21 a 50");
    expect(stockRange(100)).toBe("De 51 a 100");
    expect(stockRange(101)).toBe("De 101 a 200");
    expect(stockRange(200)).toBe("De 101 a 200");
    expect(stockRange(201)).toBe("De 201 a 500");
    expect(stockRange(500)).toBe("De 201 a 500");
    expect(stockRange(501)).toBe("De 501 a 1.000");
    expect(stockRange(1000)).toBe("De 501 a 1.000");
    expect(stockRange(1001)).toBe("Más de 1.000");
    expect(stockRange(23003)).toBe("Más de 1.000");
    expect(stockRange(null)).toBe("");
    expect(stockRange(undefined)).toBe("");
  });

  it("tells official dealers (sell new) from used-car dealers", () => {
    expect(professionalType(["Coches Ocasión"])).toBe("Compraventa");
    expect(professionalType(["Coches Nuevos", "Coches Ocasión"])).toBe("Concesionario oficial");
    expect(professionalType(["Motos Nuevas"])).toBe("Concesionario oficial");
    expect(professionalType(null)).toBe("");
  });

  it("picks the main kind of vehicle", () => {
    expect(vehicleType(["Motos Ocasión", "Coches Ocasión"])).toBe("Coches");
    expect(vehicleType(["Motos Nuevas"])).toBe("Motos");
    expect(vehicleType(["Caravanas Ocasión"])).toBe("Caravanas");
    expect(vehicleType([])).toBe("");
  });

  it("splits the dealer type in two columns and leaves the rest as shown", () => {
    const tipo: BaseColumn = {
      id: "tipo_de_concesionario",
      name: "Tipo de concesionario",
      type: "multi",
      options: ["Coches Nuevos", "Coches Ocasión"],
      filledBy: "both",
    };
    expect(exportFields(tipo).map((f) => f.name)).toEqual(["Tipo de profesional", "Tipo de vehículo"]);
    const city: BaseColumn = { id: "city", name: "Ciudad", type: "text", filledBy: "agent" };
    expect(exportFields(city).map((f) => f.value("Málaga"))).toEqual(["Málaga"]);
  });
});
