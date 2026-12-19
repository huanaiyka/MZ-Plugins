/*:
 * @target MZ
 * @plugindesc 敌人能力值倍率
 * @author 幻爱
 * @url https://github.com/huanaiyka/MZ-Plugins
 * @help
 * ============================================================================
 * 简介
 * ============================================================================
 * 1. 敌人备注标签设置能力值倍率。
 * 2. 插件参数中配置"变体列表"，按几率遇到高倍率敌人，
 *    且每个变体可以有自己的单独称呼、名字颜色、第0回合强制技能、
 *    攻击附加异常状态与倍率。
 *
 * ============================================================================
 * 变体列表参数格式
 * ============================================================================
 * 在「变体列表」中添加条目，每条包含：
 *   enemyId           : 敌人ID
 *   chance            : 触发几率(%)，0~100；同敌人多条按顺序独立掷骰，先中先得
 *   nameMode          : prefix（前缀「显示名·原名」） / replace（完全替换）
 *   displayName       : 变体称呼；前缀模式填「精英」→「精英·原名」，留空不改名
 *   nameColor         : 名字颜色。支持 #RRGGBB / #RGB / CSS颜色名，或 MZ 色板数字；留空默认
 *   zeroTurnSkillId   : 第0回合（入战后、第1回合前）强制使用的技能ID（0 表示不强制）
 *   attackStateId     : 变体敌人每次攻击命中后尝试附加的状态ID（0 表示不附加）
 *   attackStateChance : 附加状态几率(%)，0~100
 *   attackStateIgnoreResist : 是否无视目标状态抗性/免疫（开启则强制尝试挂上）
 *   rateTags          : 附加倍率标签（与敌人备注语法相同，可写多个）
 *
 * ============================================================================
 * 常用颜色参考（MZ 色板编号 / 十六进制）
 * ============================================================================
 *   普通 / 默认    : 留空 或 #F8FAFC
 *   精英 / 稀有    : 4      或 #3B82F6（蓝）
 *   史诗 / 变异    : 14     或 #22C55E（绿）
 *   头目 / 危险    : 2      或 #F59E0B（橙）
 *   噩梦 / 首领    : 27     或 #A855F7（紫）
 *   狂暴 / 致命    : 10     或 #EF4444（红）
 *   远古 / 神话    : 17     或 #06B6D4（青）
 *   暗影 / 诅咒    : 8      或 #94A3B8（灰）
 *
 * ============================================================================
 * 备注标签
 * ============================================================================
 *   <EnemyRate: x>           所有属性统一乘以 x
 *   <EnemyCombatRate: x>     攻/防/魔/魔防 统一乘以 x
 *   <EnemyPowRate: x>        攻击+魔法力
 *   <EnemyGuaRate: x>        防御+魔法防御
 *   <EnemyHPRate: x> / <EnemyMPRate: x>
 *   <EnemyAtkRate: x> / <EnemyDefRate: x>
 *   <EnemyMatRate: x> / <EnemyMdfRate: x>
 *   <EnemyAgiRate: x> / <EnemyLukRate: x>
 *   <ZeroTurnSkill: id>      敌人基础第0回合强制技能ID（变体未配置时生效）
 *
 * ============================================================================
 * 更新日志
 * ============================================================================
 * v1.4.0(2026-12-19)
 *   - 新增变体敌人每次攻击概率附加异常状态（支持抗性判断与无视抗性开关）。
 *
 * v1.3.0 
 *   - 战斗左上角的行动提示现在也会显示怪物变体的专属颜色（可按需开启或关闭）。
 *
 * v1.2.0
 *   - 新增怪物名字颜色区分（例如精英怪为蓝色），在选怪列表等战斗界面中更容易一眼辨认强敌。
 *   - 新增“开场先手技能”机制：部分变体怪物会在进入战斗后、第1回合开始前直接释放专属技能。
 *
 * v1.1.0
 *   - 新增怪物名字颜色区分，如精英变体怪会显示为「精英·原名」或「精英」。
 *
 * @param showVariantNameBeforeBattle
 * @text 战斗前显示变体名称
 * @desc 是否在战斗开始提示（如“XX 出现了！”）中显示变体名称。关闭则战前显示原名，入战后显示变体名。
 * @type boolean
 * @on 显示
 * @off 不显示
 * @default true
 *
 * @param enableNameColorInBattle
 * @text 战斗中启用名字颜色
 * @desc 是否在敌人选择窗口等战斗界面中按配置绘制怪物名字颜色。
 * @type boolean
 * @on 启用
 * @off 关闭
 * @default true
 *
 * @param showColorInBattleLog
 * @text 左上战斗信息显示颜色
 * @desc 是否在左上角战斗信息窗口（Window_BattleLog）中为变体怪物名称显示颜色。
 * @type boolean
 * @on 显示
 * @off 不显示
 * @default true
 *
 * @param defaultEnemyNameColor
 * @text 默认怪物名字颜色
 * @desc 未触发变体或变体未填颜色时的默认颜色。支持 #RRGGBB 或 MZ 色板编号（留空为系统默认）。
 * @type string
 * @default
 *
 * @param variantList
 * @text 变体列表
 * @desc 每个条目对应一个敌人变体，按几率触发，可单独设置名称、颜色、第0回合技能、攻击状态与倍率。
 * @type struct<Variant>[]
 * @default []
 */

/*~struct~Variant:
 * @param enemyId
 * @text 敌人ID
 * @desc 数据库中的敌人ID
 * @type enemy
 * @default 1
 *
 * @param chance
 * @text 触发几率(%)
 * @desc 0~100，遭遇该变体的概率（多条目按顺序独立判定，先命中先得）
 * @type number
 * @min 0
 * @max 100
 * @decimals 0
 * @default 30
 *
 * @param nameMode
 * @text 名称模式
 * @desc 前缀=精英·原名；完全替换=完全改名。严格按此选项生效。
 * @type select
 * @option 前缀
 * @value prefix
 * @option 完全替换
 * @value replace
 * @default prefix
 *
 * @param displayName
 * @text 显示名称
 * @desc 变体的称呼。前缀模式填"精英"→显示"精英·原名"；留空不改名。
 * @type string
 * @default 精英
 *
 * @param nameColor
 * @text 名字颜色
 * @desc 填 #RRGGBB（如 #3B82F6 蓝、#A855F7 紫）或 MZ 色板编号（详见帮助）；留空使用默认色。
 * @type string
 * @default #3B82F6
 *
 * @param zeroTurnSkillId
 * @text 第0回合强制技能
 * @desc 入战后、第1回合前强制施放的技能ID（0 表示不强制）。
 * @type skill
 * @default 0
 *
 * @param attackStateId
 * @text 攻击附加状态
 * @desc 变体敌人每次攻击命中后尝试附加的状态ID（0 表示不附加）。
 * @type state
 * @default 0
 *
 * @param attackStateChance
 * @text 附加状态几率(%)
 * @desc 0~100，每次攻击触发附加状态的概率。
 * @type number
 * @min 0
 * @max 100
 * @decimals 0
 * @default 0
 *
 * @param attackStateIgnoreResist
 * @text 无视状态抗性
 * @desc 开启后即使目标对该状态免疫/抗性为0也会尝试附加；关闭则尊重目标有效度。
 * @type boolean
 * @on 无视
 * @off 尊重抗性
 * @default false
 *
 * @param rateTags
 * @text 倍率标签
 * @desc 直接粘贴备注标签原文（与敌人备注语法一致），可写多个标签。
 * @type note
 * @default "<EnemyHPRate: 2.0>"
 */

(() => {
    'use strict';

    const pluginName = 'Huanaiyka_EnemyParamRate';
    const params = PluginManager.parameters(pluginName);

    const SHOW_VARIANT_NAME_BEFORE_BATTLE = (params['showVariantNameBeforeBattle'] ?? 'true') === 'true';
    const ENABLE_NAME_COLOR_IN_BATTLE = (params['enableNameColorInBattle'] ?? 'true') === 'true';
    const SHOW_COLOR_IN_BATTLE_LOG = (params['showColorInBattleLog'] ?? 'true') === 'true';
    const DEFAULT_ENEMY_NAME_COLOR = String(params['defaultEnemyNameColor'] ?? '').trim();

    const PARAM_TAGS = [
        'EnemyHPRate', 'EnemyMPRate', 'EnemyAtkRate', 'EnemyDefRate',
        'EnemyMatRate', 'EnemyMdfRate', 'EnemyAgiRate', 'EnemyLukRate'
    ];

    let _formattingDepth = 0;
    let _isPreBattlePhase = false;
    let _logCurrentEnemies = [];

    // ============================================================
    // 一、解析倍率表达式与颜色
    // ============================================================
    function parseRateValue(rawStr) {
        if (!rawStr || typeof rawStr !== 'string' || rawStr.trim() === '') return null;
        const trimmed = rawStr.trim();

        let expression = trimmed.replace(/v\s*\[\s*(\d+)\s*\]/gi, (match, varId) => {
            const id = parseInt(varId, 10);
            if (id < 1 || !$gameVariables) return '0';
            const value = $gameVariables.value(id);
            return typeof value === 'number' && !isNaN(value) ? value.toString() : '0';
        });

        expression = expression.replace(/(\d+(?:\.\d+)?)\s*%/g, (m, num) =>
            (parseFloat(num) / 100).toString());

        try {
            const sanitized = expression.replace(/[^0-9+\-*/().]/g, '');
            if (!sanitized) return null;
            const result = Function('"use strict"; return (' + sanitized + ')')();
            if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
                return result > 0 ? result : null;
            }
            return null;
        } catch (e) {
            console.warn('倍率表达式解析失败:', expression, e);
            return null;
        }
    }

    function resolveColorSpec(colorSpec, windowBase) {
        const raw = String(colorSpec || '').trim();
        if (!raw) return null;
        if (/^\d+$/.test(raw)) {
            const colorId = parseInt(raw, 10);
            if (windowBase && typeof windowBase.textColor === 'function') {
                return windowBase.textColor(colorId);
            }
            if (typeof ColorManager !== 'undefined' && typeof ColorManager.textColor === 'function') {
                return ColorManager.textColor(colorId);
            }
            return null;
        }
        return raw;
    }

    // ============================================================
    // 二、从标签文本提取 8 项倍率数组与备注技能
    // ============================================================
    function extractRatesFromText(text) {
        const rates = [1, 1, 1, 1, 1, 1, 1, 1];
        if (!text) return rates;

        const note = String(text);

        function extractValue(tagName) {
            const regex = new RegExp(`<${tagName}:\\s*([^>]+)>`, 'i');
            const match = note.match(regex);
            if (!match) return null;
            return parseRateValue(match[1].trim());
        }

        const g = extractValue('EnemyRate');
        if (g !== null) rates.fill(g);

        const c = extractValue('EnemyCombatRate');
        if (c !== null) rates[2] = rates[3] = rates[4] = rates[5] = c;

        const p = extractValue('EnemyPowRate');
        if (p !== null) { rates[2] = p; rates[4] = p; }

        const gu = extractValue('EnemyGuaRate');
        if (gu !== null) { rates[3] = gu; rates[5] = gu; }

        PARAM_TAGS.forEach((tag, i) => {
            const v = extractValue(tag);
            if (v !== null) rates[i] = v;
        });

        for (let i = 0; i < 8; i++) {
            if (typeof rates[i] !== 'number' || isNaN(rates[i]) || rates[i] <= 0) rates[i] = 1;
        }
        return rates;
    }

    function getParamRates(dataEnemy) {
        if (!dataEnemy) return [1, 1, 1, 1, 1, 1, 1, 1];
        return extractRatesFromText(dataEnemy.note || '');
    }

    function getNoteSkillId(dataEnemy, tagName) {
        if (!dataEnemy || !dataEnemy.note) return 0;
        const regex = new RegExp(`<${tagName}:\\s*(\\d+)>`, 'i');
        const match = String(dataEnemy.note).match(regex);
        if (!match) return 0;
        const skillId = parseInt(match[1], 10);
        return skillId > 0 ? skillId : 0;
    }

    // ============================================================
    // 三、解析显示名称与模式（严格按 nameMode 生效）
    // ============================================================
    function parseDisplayNameConfig(rawName, rawMode) {
        const modeRaw = String(rawMode ?? '').trim().toLowerCase();
        const mode = (modeRaw === 'replace' || modeRaw === '完全替换') ? 'replace' : 'prefix';
        let displayName = String(rawName ?? '').trim();
        if (displayName.startsWith('=')) {
            displayName = displayName.slice(1).trim();
        }
        return {
            nameMode: mode,
            displayName
        };
    }

    // ============================================================
    // 四、解析 struct<Variant>[] 列表
    // ============================================================
    let VARIANT_GROUPS = null;

    function loadVariants() {
        if (VARIANT_GROUPS) return VARIANT_GROUPS;

        let rawArr = [];
        try {
            rawArr = JSON.parse(params['variantList'] || '[]');
        } catch (e) {
            console.error('变体列表 JSON 解析失败', e);
            rawArr = [];
        }

        const list = [];
        for (const rawItem of rawArr) {
            let item = rawItem;
            if (typeof item === 'string') {
                try { item = JSON.parse(item); } catch (e) { continue; }
            }

            const enemyId = Number(item.enemyId) || 0;
            const chance = Number(item.chance) || 0;
            if (enemyId < 1 || chance <= 0) continue;

            let rateStr = item.rateTags ?? '';
            try {
                if (typeof rateStr === 'string') rateStr = JSON.parse(rateStr);
            } catch (_) { /* 保持原样 */ }

            const rawTagText = String(rateStr || '');
            const nameCfg = parseDisplayNameConfig(item.displayName, item.nameMode);
            const zeroTurnSkillId = Math.max(0, Number(item.zeroTurnSkillId) || 0);
            const attackStateId = Math.max(0, Number(item.attackStateId) || 0);
            const attackStateChance = Math.max(0, Math.min(100, Number(item.attackStateChance) || 0));
            const attackStateIgnoreResist = String(item.attackStateIgnoreResist ?? 'false') === 'true';

            list.push({
                enemyId,
                chance: Math.min(100, chance),
                nameMode: nameCfg.nameMode,
                displayName: nameCfg.displayName,
                nameColor: String(item.nameColor ?? '').trim(),
                zeroTurnSkillId,
                attackStateId,
                attackStateChance,
                attackStateIgnoreResist,
                rates: extractRatesFromText(rawTagText)
            });
        }

        const grouped = new Map();
        for (const v of list) {
            if (!grouped.has(v.enemyId)) grouped.set(v.enemyId, []);
            grouped.get(v.enemyId).push(v);
        }
        VARIANT_GROUPS = grouped;
        return grouped;
    }

    function rollVariant(enemyId) {
        const id = Number(enemyId);
        if (!id || id < 1) return null;
        const variants = loadVariants().get(id);
        if (!variants || !variants.length) return null;
        for (const v of variants) {
            if (Math.random() * 100 < v.chance) return v;
        }
        return null;
    }

    // ============================================================
    // 五、变体缓存
    // ============================================================
    const _enemyVariantCache = new WeakMap();

    function getEnemyIdOf(enemy) {
        if (!enemy) return 0;
        if (typeof enemy.enemyId === 'function') {
            try {
                const id = enemy.enemyId();
                if (id > 0) return id;
            } catch (_) { /* ignore */ }
        }
        if (typeof enemy._enemyId === 'number' && enemy._enemyId > 0) {
            return enemy._enemyId;
        }
        return 0;
    }

    const _Game_Enemy_setup = Game_Enemy.prototype.setup;
    Game_Enemy.prototype.setup = function(enemyId, x, y) {
        _enemyVariantCache.set(this, rollVariant(enemyId));
        _Game_Enemy_setup.call(this, enemyId, x, y);
    };

    function getVariantFor(enemy) {
        if (!enemy) return null;
        if (_isPreBattlePhase && !SHOW_VARIANT_NAME_BEFORE_BATTLE) {
            return null;
        }
        if (!_enemyVariantCache.has(enemy)) {
            const id = getEnemyIdOf(enemy);
            _enemyVariantCache.set(enemy, rollVariant(id));
        }
        return _enemyVariantCache.get(enemy);
    }

    Game_Enemy.prototype.variantData = function() {
        return _enemyVariantCache.get(this) ?? null;
    };

    Game_Enemy.prototype.nameColorSpec = function() {
        const variant = this.variantData();
        if (variant && variant.nameColor) return variant.nameColor;
        if (DEFAULT_ENEMY_NAME_COLOR) return DEFAULT_ENEMY_NAME_COLOR;
        return '';
    };

    Game_Enemy.prototype.nameColor = function(windowBase = null) {
        return resolveColorSpec(this.nameColorSpec(), windowBase);
    };

    // ============================================================
    // 名称格式化（防重复前缀/防重入，保留字母后缀）
    // ============================================================
    function applyVariantName(baseName, variant, enemy) {
        if (typeof baseName !== 'string') return baseName;
        if (!variant || !variant.displayName) return baseName;

        const display = variant.displayName;
        const suffix = (enemy && enemy._plural && enemy._letter) ? (' ' + enemy._letter) : '';

        if (variant.nameMode === 'replace') {
            if (baseName === display || baseName === display + suffix) {
                return baseName;
            }
            const tailMatch = baseName.match(/(?: [A-Z])$/);
            if (tailMatch) {
                return display + tailMatch[0];
            }
            return display + suffix;
        }

        const prefix = display + '·';
        if (baseName.startsWith(prefix)) {
            return baseName;
        }
        return prefix + baseName;
    }

    // ============================================================
    // 六、覆写 paramBase：基础倍率 × 变体倍率
    // ============================================================
    const _Game_Enemy_paramBase = Game_Enemy.prototype.paramBase;
    Game_Enemy.prototype.paramBase = function(paramId) {
        const originalBase = _Game_Enemy_paramBase.call(this, paramId);
        if (typeof originalBase !== 'number' || isNaN(originalBase)) return 0;

        try {
            const baseRates = getParamRates(this.enemy());
            let rate = baseRates[paramId] ?? 1;

            const variant = _enemyVariantCache.get(this) ?? null;
            if (variant && variant.rates) {
                rate *= variant.rates[paramId] ?? 1;
            }

            const result = Math.round(originalBase * rate);
            return Number.isFinite(result) ? result : originalBase;
        } catch (e) {
            console.error('EnemyParamRate 计算错误:', e);
            return originalBase;
        }
    };

    // ============================================================
    // 七、覆写 originalName 与 name
    // ============================================================
    if (Game_Enemy.prototype.originalName) {
        const _Game_Enemy_originalName = Game_Enemy.prototype.originalName;
        Game_Enemy.prototype.originalName = function() {
            const baseName = _Game_Enemy_originalName.call(this);
            if (_formattingDepth > 0) {
                return baseName;
            }
            const variant = getVariantFor(this);
            if (!variant || !variant.displayName) return baseName;
            if (variant.nameMode === 'replace') {
                return baseName === variant.displayName ? baseName : variant.displayName;
            }
            const prefix = variant.displayName + '·';
            return baseName.startsWith(prefix) ? baseName : prefix + baseName;
        };
    }

    const _Game_Enemy_name = Game_Enemy.prototype.name;
    Game_Enemy.prototype.name = function() {
        if (_formattingDepth > 0) {
            return _Game_Enemy_name.call(this);
        }
        _formattingDepth++;
        try {
            const rawName = _Game_Enemy_name.call(this);
            const variant = getVariantFor(this);
            return applyVariantName(rawName, variant, this);
        } finally {
            _formattingDepth = Math.max(0, _formattingDepth - 1);
        }
    };

    // ============================================================
    // 八、第0回合强制战斗行动技能（MZ _actionBattlers 驱动）
    // ============================================================
    function getZeroTurnSkillId(enemy) {
        const variant = enemy.variantData();
        if (variant && variant.zeroTurnSkillId > 0) {
            return variant.zeroTurnSkillId;
        }
        return getNoteSkillId(enemy.enemy(), 'ZeroTurnSkill');
    }

    let _zeroTurnRunning = false;
    let _zeroTurnTriggeredOnce = false;

    function prepareZeroTurnActions() {
        const battlers = [];
        if (!$gameTroop) return battlers;

        for (const enemy of $gameTroop.members()) {
            if (!enemy || !enemy.isAlive() || !enemy.canMove()) continue;
            const skillId = getZeroTurnSkillId(enemy);
            if (!skillId || !$dataSkills[skillId]) continue;

            const action = new Game_Action(enemy, true);
            action.setSkill(skillId);
            if (!action.isValid()) continue;

            action.decideRandomTarget();
            enemy._actions = [action];
            battlers.push(enemy);
        }
        return battlers;
    }

    const _BattleManager_setup = BattleManager.setup;
    BattleManager.setup = function(troopId, canEscape, canLose) {
        _zeroTurnRunning = false;
        _zeroTurnTriggeredOnce = false;
        _BattleManager_setup.call(this, troopId, canEscape, canLose);
    };

    const _BattleManager_startInput = BattleManager.startInput;
    BattleManager.startInput = function() {
        if (!_zeroTurnTriggeredOnce && $gameTroop && $gameTroop.turnCount() === 0) {
            _zeroTurnTriggeredOnce = true;
            const zeroBattlers = prepareZeroTurnActions();
            if (zeroBattlers.length > 0) {
                _zeroTurnRunning = true;
                this._actionBattlers = zeroBattlers;
                this._subject = null;
                this._phase = 'turn';
                return;
            }
        }
        _BattleManager_startInput.call(this);
    };

    const _BattleManager_updateTurnEnd = BattleManager.updateTurnEnd;
    BattleManager.updateTurnEnd = function() {
        if (_zeroTurnRunning) {
            _zeroTurnRunning = false;
            this._actionBattlers = [];
            this._subject = null;
            if ($gameTroop) {
                $gameTroop._turnCount = 0;
            }
            this.startInput();
            return;
        }
        _BattleManager_updateTurnEnd.call(this);
    };

    // ============================================================
    // 九、战斗窗口颜色绘制、左上战斗日志染色 & 战前提示
    // ============================================================
    const _Window_BattleEnemy_drawItem = Window_BattleEnemy.prototype.drawItem;
    Window_BattleEnemy.prototype.drawItem = function(index) {
        const enemy = this._enemies[index];
        const color = ENABLE_NAME_COLOR_IN_BATTLE && enemy
            ? enemy.nameColor(this)
            : null;

        if (color) {
            this.changeTextColor(color);
        } else {
            this.resetTextColor();
        }
        const rect = this.itemRectWithPadding(index);
        const name = enemy ? enemy.name() : '';
        this.drawText(name, rect.x, rect.y, rect.width);
        this.resetTextColor();
    };

    if (typeof Window_EnemyVisualSelect !== 'undefined' && Window_EnemyVisualSelect.prototype.drawItem) {
        const _Window_EnemyVisualSelect_drawItem = Window_EnemyVisualSelect.prototype.drawItem;
        Window_EnemyVisualSelect.prototype.drawItem = function(index) {
            const enemy = this._enemies ? this._enemies[index] : null;
            const color = ENABLE_NAME_COLOR_IN_BATTLE && enemy
                ? enemy.nameColor(this)
                : null;
            if (color) {
                this.changeTextColor(color);
            }
            _Window_EnemyVisualSelect_drawItem.call(this, index);
            if (color) {
                this.resetTextColor();
            }
        };
    }

    const _Window_BattleLog_displayAction = Window_BattleLog.prototype.displayAction;
    Window_BattleLog.prototype.displayAction = function(subject, item) {
        _logCurrentEnemies = (subject && subject.isEnemy && subject.isEnemy()) ? [subject] : [];
        _Window_BattleLog_displayAction.call(this, subject, item);
    };

    const _Window_BattleLog_displayDamage = Window_BattleLog.prototype.displayDamage;
    Window_BattleLog.prototype.displayDamage = function(target) {
        _logCurrentEnemies = (target && target.isEnemy && target.isEnemy()) ? [target] : [];
        _Window_BattleLog_displayDamage.call(this, target);
    };

    const _Window_BattleLog_displayAffectedStatus = Window_BattleLog.prototype.displayAffectedStatus;
    Window_BattleLog.prototype.displayAffectedStatus = function(target, state) {
        _logCurrentEnemies = (target && target.isEnemy && target.isEnemy()) ? [target] : [];
        _Window_BattleLog_displayAffectedStatus.call(this, target, state);
    };

    const _Window_BattleLog_drawLineText = Window_BattleLog.prototype.drawLineText;
    Window_BattleLog.prototype.drawLineText = function(index) {
        if (!SHOW_COLOR_IN_BATTLE_LOG || !$gameTroop) {
            _Window_BattleLog_drawLineText.call(this, index);
            return;
        }

        const rect = this.lineRect(index);
        this.contents.clearRect(rect.x, rect.y, rect.width, rect.height);

        const candidates = [];
        for (const e of _logCurrentEnemies) {
            if (e && e.isEnemy && e.isEnemy() && !candidates.includes(e)) {
                candidates.push(e);
            }
        }
        for (const e of $gameTroop.members()) {
            if (e && !candidates.includes(e)) {
                candidates.push(e);
            }
        }

        const text = this._lines[index] || '';
        const rules = [];
        for (const enemy of candidates) {
            const color = enemy.nameColor(this);
            const name = enemy.name();
            if (!color || !name) continue;
            if (!rules.some(r => r.name === name)) {
                rules.push({ name, color });
            }
        }
        rules.sort((a, b) => b.name.length - a.name.length);

        const defaultColor = typeof ColorManager !== 'undefined' && typeof ColorManager.normalColor === 'function'
            ? ColorManager.normalColor()
            : '#ffffff';

        const segments = [{ text, color: defaultColor }];
        for (const rule of rules) {
            const next = [];
            for (const seg of segments) {
                if (seg.color !== defaultColor || !seg.text.includes(rule.name)) {
                    next.push(seg);
                    continue;
                }
                const parts = seg.text.split(rule.name);
                for (let i = 0; i < parts.length; i++) {
                    if (parts[i]) next.push({ text: parts[i], color: defaultColor });
                    if (i < parts.length - 1) next.push({ text: rule.name, color: rule.color });
                }
            }
            segments.length = 0;
            segments.push(...next);
        }

        let x = rect.x;
        for (const seg of segments) {
            this.changeTextColor(seg.color);
            const w = this.textWidth(seg.text);
            this.drawText(seg.text, x, rect.y, w + 4, 'left');
            x += w;
        }
        this.resetTextColor();
    };

    const _Game_Troop_enemyNames = Game_Troop.prototype.enemyNames;
    Game_Troop.prototype.enemyNames = function() {
        for (const member of this.members()) {
            if (member && !_enemyVariantCache.has(member)) {
                _enemyVariantCache.set(member, rollVariant(getEnemyIdOf(member)));
            }
        }
        return _Game_Troop_enemyNames.call(this);
    };

    const _BattleManager_displayStartMessages = BattleManager.displayStartMessages;
    BattleManager.displayStartMessages = function() {
        _isPreBattlePhase = true;
        try {
            _BattleManager_displayStartMessages.call(this);
        } finally {
            _isPreBattlePhase = false;
        }
    };

    // ============================================================
    // 十、变体敌人攻击概率附加异常状态
    // ============================================================
    function tryApplyVariantAttackState(subject, target, action) {
        if (!subject || !target || !action) return;
        if (!subject.isEnemy || !subject.isEnemy()) return;
        if (!target.isAlive || !target.isAlive()) return;
        if (!action.isForOpponent || !action.isForOpponent()) return;
        if (action.isRecover && action.isRecover()) return;

        const variant = subject.variantData ? subject.variantData() : null;
        if (!variant) return;

        const stateId = variant.attackStateId || 0;
        const chance = variant.attackStateChance || 0;
        if (stateId <= 0 || chance <= 0 || !$dataStates[stateId]) return;

        const result = target.result();
        if (!result || !result.isHit()) return;

        if (Math.random() * 100 >= chance) return;

        if (!variant.attackStateIgnoreResist) {
            const stateRate = typeof target.stateRate === 'function' ? target.stateRate(stateId) : 1;
            if (stateRate <= 0) return;
        }

        if (!target.isStateAffected(stateId)) {
            target.addState(stateId);
            result.pushAddedState(stateId);
        }
    }

    const _Game_Action_apply = Game_Action.prototype.apply;
    Game_Action.prototype.apply = function(target) {
        _Game_Action_apply.call(this, target);
        try {
            tryApplyVariantAttackState(this.subject(), target, this);
        } catch (e) {
            console.error('EnemyParamRate 附加状态失败:', e);
        }
    };
})();