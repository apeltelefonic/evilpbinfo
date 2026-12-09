#include <cstdio>
int n,x[100],len;
void bt(int r,int mx){ if(r==0){ for(int i=0;i<len;i++) printf("%d%c",x[i],i+1==len?'\n':' '); return; }
 for(int v=1;v<=mx&&v<=r;v++){ if(r-v> v*(v-1)/2) continue; x[len++]=v; bt(r-v,v-1); len--; } }
int main(){ scanf("%d",&n); bt(n,n); }
