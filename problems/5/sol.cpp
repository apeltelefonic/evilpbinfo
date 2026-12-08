#include <iostream>
#include <numeric>
int main(){ int n; std::cin>>n; long long g=0; for(int i=0;i<n;i++){ long long x; std::cin>>x; g=std::gcd(g,x);} std::cout<<g<<"\n"; }
