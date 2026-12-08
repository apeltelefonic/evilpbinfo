#include <iostream>
bool p(long long n){ if(n<2) return false; for(long long d=2;d*d<=n;d++) if(n%d==0) return false; return true; }
int main(){ int t; std::cin>>t; while(t--){ long long n; std::cin>>n; std::cout<<(p(n)?"PRIM":"DAMNAT")<<"\n"; } }
