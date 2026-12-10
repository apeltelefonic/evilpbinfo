#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<long long>a(n),s;for(auto&x:a)scanf("%lld",&x);s=a;std::sort(s.begin(),s.end());s.erase(std::unique(s.begin(),s.end()),s.end());int m=s.size();std::vector<int>bit(m+1,0);
for(int i=0;i<n;i++){int k=std::lower_bound(s.begin(),s.end(),a[i])-s.begin();int c=0;for(int j=k;j;j-=j&-j)c+=bit[j];printf("%d ",c);for(int j=k+1;j<=m;j+=j&-j)bit[j]++;}puts("");}
