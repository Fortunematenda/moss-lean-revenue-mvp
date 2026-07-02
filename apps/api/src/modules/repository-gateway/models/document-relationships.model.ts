export type RelationshipType =
  | 'references'
  | 'depends_on'
  | 'supersedes'
  | 'related_to'
  | 'implements'
  | 'governs'
  | 'supports'
  | 'derives_from'
  | 'records_decision_for'
  | 'documents_change_for';

export interface RelationshipInput {
  targetDocumentCode: string;
  targetVersion?: string;
  relationshipType: RelationshipType;
  relationshipLabel?: string;
  relationshipReason?: string;
}

export interface DocumentRelationship {
  relationshipId: string;
  projectId: string;
  sourceDocumentId: string;
  sourceDocumentCode: string;
  sourceDocumentTitle: string;
  sourceDocumentType: string;
  sourceVersion: string;
  targetDocumentId: string | null;
  targetDocumentCode: string;
  targetDocumentTitle: string | null;
  targetDocumentType: string | null;
  targetVersion: string | null;
  relationshipType: RelationshipType;
  relationshipLabel: string | null;
  relationshipReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentRelationshipsRegister {
  projectId: string;
  projectName: string;
  clientName: string;
  repositoryRoot: string;
  lastUpdatedAt: string;
  totalRelationships: number;
  relationships: DocumentRelationship[];
}
