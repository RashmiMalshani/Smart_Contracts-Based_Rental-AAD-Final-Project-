package lk.ijse.smart_contract_based_rental_management.controller;

import lk.ijse.smart_contract_based_rental_management.dto.PaymentDTO;
import lk.ijse.smart_contract_based_rental_management.service.custom.PaymentService;
import lk.ijse.smart_contract_based_rental_management.util.APIResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    public ResponseEntity<APIResponse<PaymentDTO>> savePayment(@RequestBody PaymentDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Payment saved successfully", paymentService.savePayment(dto)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<APIResponse<PaymentDTO>> updatePayment(@PathVariable Long id, @RequestBody PaymentDTO dto) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Payment updated", paymentService.updatePayment(id, dto)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<APIResponse<Void>> deletePayment(@PathVariable Long id) {
        paymentService.deletePayment(id);
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Payment deleted", null));
    }

    @GetMapping("/{id}")
    public ResponseEntity<APIResponse<PaymentDTO>> getPaymentById(@PathVariable Long id) {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "Payment retrieved", paymentService.getPaymentById(id)));
    }

    @GetMapping
    public ResponseEntity<APIResponse<List<PaymentDTO>>> getAllPayments() {
        return ResponseEntity.ok(new APIResponse<>("SUCCESS", "All payments retrieved", paymentService.getAllPayments()));
    }
}
