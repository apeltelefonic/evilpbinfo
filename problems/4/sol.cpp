#include <iostream>
int main(){ std::ios::sync_with_stdio(false); std::cin.tie(nullptr);
 int n; std::cin>>n; for(int i=0;i<n;i++){ long long x,o=0; std::cin>>x; while(x){o=o*10+x%10;x/=10;} std::cout<<o<<(i+1==n?"\n":" "); } }
