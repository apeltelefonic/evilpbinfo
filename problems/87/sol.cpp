#include <cstdio>
int n,p[10];bool u[10];int cnt=0;
void bt(int k){ if(k>n){ for(int i=1;i<=n;i++) printf("%d%c",p[i],i==n?'\n':' '); cnt++; return; }
 for(int v=1;v<=n;v++) if(!u[v]&&v!=k){u[v]=1;p[k]=v;bt(k+1);u[v]=0;} }
int main(){ scanf("%d",&n); bt(1); if(!cnt) puts("NIMENI"); }
