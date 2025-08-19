try {
    // console.log('[MyOverlayImage] Starting component registration');
    
    Shopware.Component.register('sw-cms-el-config-my-overlay-image', {
        template: `
            <div class="sw-cms-el-config-my-overlay-image">
                <sw-cms-el-config-base v-if="element && element.id" :element="element">
                    <template #default>
                        <sw-media-field
                            label="Obraz"
                            :value="element.config.media.value"
                            @update:value="onMediaInput"
                        />
                        <sw-single-select
                            label="Pozycja overlay"
                            :options="overlayPositionOptions"
                            :value="element.config.overlayPosition.value"
                            @update:value="onOverlayPositionInput"
                        />
                        <div class="safe-text-editor-wrapper">
                            <sw-text-editor
                                ref="overlayTextEditor"
                                label="Tekst overlay"
                                :value="safeOverlayTextValue"
                                @update:value="onOverlayTextInput"
                                @input="onTextEditorInput"
                                @focus="onTextEditorFocus"
                                @blur="onTextEditorBlur"
                            />
                        </div>
                        <sw-entity-single-select
                            label="Kategoria (przycisk)"
                            entity="category"
                            :value="element.config.category.value"
                            @update:value="onCategoryInput"
                            search-property="name"
                        />
                        <sw-text-field
                            label="Tekst przycisku"
                            :value="element.config.buttonText.value"
                            @update:value="onButtonTextInput"
                        />
                        <sw-single-select
                            label="Styl przycisku"
                            :options="buttonStyleOptions"
                            :value="element.config.buttonStyle.value"
                            @update:value="onButtonStyleInput"
                        />
                    </template>
                </sw-cms-el-config-base>
                <div v-else style="color: red;">Brak danych elementu CMS.</div>
            </div>
        `,
        props: {
            element: {
                type: Object,
                required: true
            }
        },
        data() {
            return {
                overlayPositionOptions: [
                    { value: 'top-left', label: 'Lewy górny' },
                    { value: 'top-center', label: 'Góra, środek' },
                    { value: 'top-right', label: 'Prawy górny' },
                    { value: 'center-left', label: 'Lewy środek' },
                    { value: 'center', label: 'Centrum' },
                    { value: 'center-right', label: 'Prawy środek' },
                    { value: 'bottom-left', label: 'Lewy dolny' },
                    { value: 'bottom-center', label: 'Dół, środek' },
                    { value: 'bottom-right', label: 'Prawy dolny' }
                ],
                buttonStyleOptions: [
                    { value: false, label: 'Jasny' },
                    { value: true, label: 'Ciemny' }
                ]
            };
        },
        computed: {
            safeOverlayTextValue() {
                const value = this.element?.config?.overlayText?.value;
                // Sprawdź czy to jest poprawny string, nie null, undefined
                if (typeof value !== 'string' || value === null || value === undefined) {
                    return '';
                }
                // Jeśli to pusty string, zwróć pusty string
                if (value.trim() === '') {
                    return '';
                }
                return value;
            }
        },
        created() {
            this.initConfig();
            // Debug - sprawdź co mamy w overlayText
            console.log('[MyOverlayImage] Created - overlayText:', this.element?.config?.overlayText);
        },
        mounted() {
            this.validateElement();
            // Wyczyść potencjalne problemy z Selection API na starcie
            this.$nextTick(() => {
                this.clearSelectionErrors();
            });
        },
        watch: {
            element: {
                handler(newVal) {
                    if (newVal) {
                        try {
                            // Inicjalizacja config jako obiekt reaktywny
                            if (!newVal.config) {
                                newVal.config = {};
                            }
                            // Inicjalizacja każdego pola config jako obiekt reaktywny z value i source
                            const defaultConfig = {
                                media: { source: 'static', value: null, required: true, entity: { name: 'media' } },
                                overlayPosition: { source: 'static', value: 'center' },
                                overlayText: { source: 'static', value: '' },
                                buttonText: { source: 'static', value: 'Przejdź do kategorii' },
                                category: { source: 'static', value: null, entity: { name: 'category' } },
                                buttonStyle: { source: 'static', value: false }
                            };
                            Object.keys(defaultConfig).forEach(key => {
                                if (!newVal.config[key]) {
                                    newVal.config[key] = {};
                                }
                                Object.keys(defaultConfig[key]).forEach(prop => {
                                    if (newVal.config[key][prop] === undefined) {
                                        newVal.config[key][prop] = defaultConfig[key][prop];
                                    }
                                    // Upewnij się, że overlayText.value nigdy nie jest null
                                    if (key === 'overlayText' && prop === 'value' && newVal.config[key][prop] === null) {
                                        newVal.config[key][prop] = '';
                                    }
                                });
                            });
                            
                            this.validateElement();
                        } catch (error) {
                            console.error('[MyOverlayImage] Error in element watch handler:', error);
                        }
                    }
                },
                immediate: true,
                deep: true
            },

        },
        methods: {
            initConfig() {
                const defaultConfig = {
                    media: { source: 'static', value: null, required: true, entity: { name: 'media' } },
                    overlayPosition: { source: 'static', value: 'center' },
                    overlayText: { source: 'static', value: '' },
                    buttonText: { source: 'static', value: 'Przejdź do kategorii' },
                    category: { source: 'static', value: null, entity: { name: 'category' } },
                    buttonStyle: { source: 'static', value: false }
                };
                Object.keys(defaultConfig).forEach(key => {
                    if (!this.element.config[key]) {
                        this.element.config[key] = {};
                    }
                    Object.keys(defaultConfig[key]).forEach(prop => {
                        if (this.element.config[key][prop] === undefined) {
                            this.element.config[key][prop] = defaultConfig[key][prop];
                        }
                        // Upewnij się, że overlayText.value nigdy nie jest null
                        if (key === 'overlayText' && prop === 'value' && this.element.config[key][prop] === null) {
                            this.element.config[key][prop] = '';
                        }
                    });
                });
            },
            onMediaInput(mediaId) {
                // console.log('[MyOverlayImage] onMediaInput', mediaId);
                this.element.config.media.value = mediaId;
                this.emitElementUpdate();
            },
            onOverlayPositionInput(value) {
                this.element.config.overlayPosition.value = value;
                this.emitElementUpdate();
            },
            onOverlayTextInput(value) {
                console.log('[MyOverlayImage] onOverlayTextInput called with:', value);
                this.element.config.overlayText.value = value || '';
                this.emitElementUpdate();
            },
            onTextEditorInput(value) {
                // Dodatkowa obsługa dla @input event
                console.log('[MyOverlayImage] onTextEditorInput called with:', value);
                this.safelyUpdateTextEditor(value);
            },
            onTextEditorFocus() {
                console.log('[MyOverlayImage] Text editor focused');
                this.clearSelectionErrors();
            },
            onTextEditorBlur() {
                console.log('[MyOverlayImage] Text editor blurred');
                this.clearSelectionErrors();
            },
            safelyUpdateTextEditor(value) {
                try {
                    // Bezpieczna aktualizacja z obsługą Selection API errors
                    this.element.config.overlayText.value = value || '';
                    this.emitElementUpdate();
                } catch (error) {
                    console.error('[MyOverlayImage] Error in safelyUpdateTextEditor:', error);
                    // Fallback - resetuj do pustego stringa
                    this.element.config.overlayText.value = '';
                    this.emitElementUpdate();
                }
            },
            clearSelectionErrors() {
                // Wyczyść potencjalne problemy z Selection API
                try {
                    if (window.getSelection) {
                        const selection = window.getSelection();
                        if (selection && selection.rangeCount > 0) {
                            // Usuń wszystkie zaznaczenia, które mogą powodować problemy
                            selection.removeAllRanges();
                        }
                    }
                } catch (error) {
                    console.log('[MyOverlayImage] Selection clear error (harmless):', error);
                }
            },
            onButtonTextInput(value) {
                this.element.config.buttonText.value = value;
                this.emitElementUpdate();
            },
            onCategoryInput(value) {
                this.element.config.category.value = value;
                this.emitElementUpdate();
            },
            onButtonStyleInput(value) {
                this.element.config.buttonStyle.value = value;
                this.emitElementUpdate();
            },
            emitElementUpdate() {
                this.$emit('element-update', this.element);
            },

            validateElement() {
                try {
                    if (!this.element) {
                        return false;
                    }
                    if (!this.element.config) {
                        return false;
                    }
                    if (!this.element.config.overlayPosition) {
                        return false;
                    }
                    if (!this.element.config.overlayText) {
                        return false;
                    }
                    if (!this.element.config.buttonText) {
                        return false;
                    }
                    if (!this.element.config.category) {
                        return false;
                    }
                    if (!this.element.config.buttonStyle) {
                        return false;
                    }
                    return true;
                } catch (error) {
                    return false;
                }
            }
        }
    });
    // console.log('[MyOverlayImage] Component registration completed');
} catch (e) {
    console.error('[MyOverlayImage] ERROR in component registration:', e);
}