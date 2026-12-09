#include <cstdio>
int n,k,S,x[25],cnt=0;
void bt(int i,int from,int s){ if(i==k){ if(s==S){ for(int j=0;j<k;j++) printf("%d%c",x[j],j+1==k?'\n':' '); cnt++; } return; }
 for(int v=from;v<=n;v++){ int r=k-i-1; if(s+v+r*v+r*(r+1)/2>S) break; if(s+v+r*n-r*(r-1)/2<S) continue; x[i]=v; bt(i+1,v+1,s+v);} }
int main(){ scanf("%d %d %d",&n,&k,&S); bt(0,1,0); if(!cnt) puts("IMPOSIBIL"); }
