import '../models/mosque_model.dart';
import '../services/app_state.dart';

/// Kontrak Repository Masjid untuk integrasi REST API Express.js
abstract class MosqueRepository {
  Future<List<MosqueModel>> getMosques();
  Future<MosqueModel?> getMosqueById(String id);
  Future<void> createMosque(MosqueModel mosque);
  Future<void> updateMosque(MosqueModel mosque);
  Future<void> deleteMosque(String id);
}

/// Implementasi lokal in-memory berbasis AppState untuk demonstrasi frontend
class LocalMosqueRepository implements MosqueRepository {
  final AppState _appState;

  LocalMosqueRepository(this._appState);

  @override
  Future<List<MosqueModel>> getMosques() async {
    return _appState.mosques;
  }

  @override
  Future<MosqueModel?> getMosqueById(String id) async {
    final list = _appState.mosques.where((m) => m.id == id).toList();
    return list.isNotEmpty ? list.first : null;
  }

  @override
  Future<void> createMosque(MosqueModel mosque) async {
    await _appState.addMosque(mosque);
  }

  @override
  Future<void> updateMosque(MosqueModel mosque) async {
    await _appState.updateMosque(mosque);
  }

  @override
  Future<void> deleteMosque(String id) async {
    await _appState.deleteMosque(id);
  }
}
