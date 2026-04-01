package lk.ijse.smart_contract_based_rental_management.controller;

import lk.ijse.smart_contract_based_rental_management.dto.PropertyDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.PropertyService;
import lk.ijse.smart_contract_based_rental_management.util.APIResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/properties")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PropertyController {

    private final PropertyService propertyService;

    @PostMapping
    public ResponseEntity<APIResponse<PropertyDTO>> saveProperty(@RequestBody PropertyDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Property saved successfully", propertyService.saveProperty(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<APIResponse<PropertyDTO>> updateProperty(@PathVariable Long id, @RequestBody PropertyDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Property updated successfully", propertyService.updateProperty(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<APIResponse<Void>> deleteProperty(@PathVariable Long id) {
        propertyService.deleteProperty(id);
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Property deleted successfully", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<APIResponse<PropertyDTO>> getPropertyById(@PathVariable Long id) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Property retrieved", propertyService.getPropertyById(id)));
    }

    @GetMapping
    public ResponseEntity<APIResponse<List<PropertyDTO>>> getAllProperties() {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "All properties retrieved", propertyService.getAllProperties()));
    }
}
