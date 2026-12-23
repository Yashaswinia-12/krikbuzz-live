package com.placement.backend.controller;

import com.placement.backend.service.SimulationService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/matches")
public class SimulationController {

    private final SimulationService simulationService;

    public SimulationController(SimulationService simulationService) {
        this.simulationService = simulationService;
    }

    @PostMapping("/{id}/simulate")
    public Map<String, Object> simulate(@PathVariable Long id) {
        return simulationService.simulate(id);
    }
}