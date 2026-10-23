import '../models/finance_model.dart';
import '../services/app_state.dart';

/// Kontrak Repository Keuangan untuk REST API Express.js
abstract class FinanceRepository {
  Future<List<FinanceModel>> getFinances(String mosqueId);
  Future<void> createTransaction(FinanceModel transaction);
  Future<void> deleteTransaction(String id);
  Future<double> getBalance(String mosqueId);
}

/// Implementasi lokal berbasis AppState
class LocalFinanceRepository implements FinanceRepository {
  final AppState _appState;

  LocalFinanceRepository(this._appState);

  @override
  Future<List<FinanceModel>> getFinances(String mosqueId) async {
    return _appState.finances.where((f) => f.mosqueId == mosqueId).toList();
  }

  @override
  Future<void> createTransaction(FinanceModel transaction) async {
    await _appState.addFinance(transaction);
  }

  @override
  Future<void> deleteTransaction(String id) async {
    await _appState.deleteFinance(id);
  }

  @override
  Future<double> getBalance(String mosqueId) async {
    return _appState.getMosqueBalance(mosqueId);
  }
}
