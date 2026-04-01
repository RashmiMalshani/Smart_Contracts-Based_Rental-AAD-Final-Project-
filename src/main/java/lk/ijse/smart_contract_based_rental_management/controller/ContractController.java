package lk.ijse.smart_contract_based_rental_management.controller;

import lk.ijse.smart_contract_based_rental_management.dto.ContractDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.ContractService;
import lk.ijse.smart_contract_based_rental_management.util.APIResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/contracts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ContractController {

    private final ContractService contractService;

    @PostMapping
    public ResponseEntity<APIResponse<ContractDTO>> saveContract(@RequestBody ContractDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Contract saved successfully", contractService.saveContract(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<APIResponse<ContractDTO>> updateContract(@PathVariable Long id, @RequestBody ContractDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Contract updated", contractService.updateContract(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<APIResponse<Void>> deleteContract(@PathVariable Long id) {
        contractService.deleteContract(id);
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Contract deleted", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<APIResponse<ContractDTO>> getContractById(@PathVariable Long id) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Contract retrieved", contractService.getContractById(id)));
    }

    @GetMapping
    public ResponseEntity<APIResponse<List<ContractDTO>>> getAllContracts() {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "All contracts retrieved", contractService.getAllContracts()));
    }
}
