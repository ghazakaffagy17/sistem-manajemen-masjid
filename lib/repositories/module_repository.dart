import '../models/system_module_model.dart';
import '../services/app_state.dart';

/// Kontrak Repository Modul Sistem untuk REST API Express.js
abstract class ModuleRepository {
  Future<List<SystemModuleModel>> getAllModules();
  Future<List<MosqueModuleConfigModel>> getModuleConfigs(String mosqueId);
  Future<void> updateModuleConfig(
    String mosqueId,
    String moduleId,
    bool isEnabled,
  );
}

/// Implementasi lokal berbasis AppState
class LocalModuleRepository implements ModuleRepository {
  final AppState _appState;

  LocalModuleRepository(this._appState);

  @override
  Future<List<SystemModuleModel>> getAllModules() async {
    return _appState.systemModules;
  }

  @override
  Future<List<MosqueModuleConfigModel>> getModuleConfigs(
    String mosqueId,
  ) async {
    return _appState.moduleConfigs
        .where((c) => c.mosqueId == mosqueId)
        .toList();
  }

  @override
  Future<void> updateModuleConfig(
    String mosqueId,
    String moduleId,
    bool isEnabled,
  ) async {
    await _appState.toggleModule(mosqueId, moduleId, isEnabled);
  }
}
