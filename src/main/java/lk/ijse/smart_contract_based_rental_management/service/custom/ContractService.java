package lk.ijse.smart_contract_based_rental_management.service.custom;

import lk.ijse.smart_contract_based_rental_management.dto.ContractDTO;

import java.util.List;

public interface ContractService {
    ContractDTO saveContract(ContractDTO contractDTO);
    ContractDTO updateContract(Long id, ContractDTO contractDTO);
    void deleteContract(Long id);
    ContractDTO getContractById(Long id);
    List<ContractDTO> getAllContracts();
}
