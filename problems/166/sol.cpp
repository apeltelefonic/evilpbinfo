#include <cstdio>
#include <vector>
int main(){int n,k;scanf("%d %d",&n,&k);std::vector<int>a(n),f(1000001,0);for(auto&x:a)scanf("%d",&x);int d=0,l=0,best=0;
for(int r=0;r<n;r++){if(f[a[r]]++==0)d++;while(d>k){if(--f[a[l++]]==0)d--;}if(r-l+1>best)best=r-l+1;}printf("%d\n",best);}
