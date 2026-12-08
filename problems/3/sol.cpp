#include <iostream>
#include <string>
int main(){ int n; std::cin>>n; long long tot=0; int cnt=0;
 for(int i=0;i<n;i++){ std::string s; std::cin>>s; for(char ch:s) tot+=ch=='6'; if(s.find("666")!=std::string::npos) cnt++; }
 std::cout<<tot<<"\n"<<cnt<<"\n"; }
