#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n;scanf("%d",&n);std::vector<std::vector<long long>>a(n);for(int i=0;i<n;i++){a[i].resize(i+1);for(auto&x:a[i])scanf("%lld",&x);}
for(int i=n-2;i>=0;i--)for(int j=0;j<=i;j++)a[i][j]+=std::max(a[i+1][j],a[i+1][j+1]);printf("%lld\n",a[0][0]);}
