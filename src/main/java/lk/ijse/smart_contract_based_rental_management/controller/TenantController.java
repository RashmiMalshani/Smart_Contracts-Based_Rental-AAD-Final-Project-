package lk.ijse.smart_contract_based_rental_management.controller;

import lk.ijse.smart_contract_based_rental_management.dto.TenantDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.TenantService;
import lk.ijse.smart_contract_based_rental_management.util.APIResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tenants")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TenantController {

    private final TenantService tenantService;

    @PostMapping
    public ResponseEntity<APIResponse<TenantDTO>> saveTenant(@RequestBody TenantDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Tenant saved successfully", tenantService.saveTenant(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<APIResponse<TenantDTO>> updateTenant(@PathVariable Long id, @RequestBody TenantDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Tenant updated successfully", tenantService.updateTenant(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<APIResponse<Void>> deleteTenant(@PathVariable Long id) {
        tenantService.deleteTenant(id);
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Tenant deleted successfully", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<APIResponse<TenantDTO>> getTenantById(@PathVariable Long id) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Tenant retrieved successfully", tenantService.getTenantById(id)));
    }

    @GetMapping
    public ResponseEntity<APIResponse<List<TenantDTO>>> getAllTenants() {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "All tenants retrieved", tenantService.getAllTenants()));
    }
}
