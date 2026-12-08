#include <iostream>
#include <vector>
#include <algorithm>
int main(){ int n; std::cin>>n; std::vector<long long> e,o; for(int i=0;i<n;i++){ long long x; std::cin>>x; (x%2==0?e:o).push_back(x);} 
 std::sort(e.begin(),e.end()); std::sort(o.rbegin(),o.rend()); bool f=true;
 for(auto x:e){ if(!f) std::cout<<' '; std::cout<<x; f=false;} for(auto x:o){ if(!f) std::cout<<' '; std::cout<<x; f=false;} std::cout<<"\n"; }
