#include <cstdio>
#include <vector>
int n;std::vector<int>a;
long long atMost(int k){if(k<=0)return 0;std::vector<int>f(1000001,0);int d=0,l=0;long long c=0;for(int r=0;r<n;r++){if(f[a[r]]++==0)d++;while(d>k){if(--f[a[l++]]==0)d--;}c+=r-l+1;}return c;}
int main(){int k;scanf("%d %d",&n,&k);a.resize(n);for(auto&x:a)scanf("%d",&x);printf("%lld\n",atMost(k)-atMost(k-1));}
