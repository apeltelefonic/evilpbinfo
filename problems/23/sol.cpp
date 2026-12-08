#include <cstdio>
#include <vector>
int main(){ int n; scanf("%d",&n); std::vector<int> f(1000001,0); for(int i=0;i<n;i++){ int x; scanf("%d",&x); f[x]++; }
 bool any=false; for(int x=0;x<=1000000;x++) if(f[x]>=2){ if(any) printf(" "); printf("%d",x); any=true; }
 if(!any) printf("NICIUNUL"); printf("\n"); }
