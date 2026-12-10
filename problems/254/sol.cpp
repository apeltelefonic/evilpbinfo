#include <cstdio>
#include <vector>
#include <iostream>
#include <string>
int main(){int n,m;std::cin>>n>>m;std::vector<std::string>a(n);for(auto&s:a)std::cin>>s;const long long M=1000000007;std::vector<long long>d(m,0);
for(int i=0;i<n;i++)for(int j=0;j<m;j++){if(a[i][j]=='#'){d[j]=0;continue;}if(i==0&&j==0){d[j]=1;continue;}if(j)d[j]=(d[j]+d[j-1])%M;}printf("%lld\n",d[m-1]);}
