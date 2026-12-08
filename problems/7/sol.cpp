#include <iostream>
#include <vector>
int main(){ int n; std::cin>>n; std::vector<long long> P(n+1,0); for(int i=1;i<=n;i++){ long long x; std::cin>>x; P[i]=P[i-1]+x; }
 long long best=0; int bl=0,br=0; long long mn=P[0]; int mi=0; bool has=false;
 for(int r=1;r<=n;r++){ long long s=P[r]-mn; int l=mi+1;
   if(!has || s>best || (s==best && l<bl)){ best=s; bl=l; br=r; has=true; }
   if(P[r]<mn){ mn=P[r]; mi=r; } }
 std::cout<<best<<" "<<bl<<" "<<br<<"\n"; }
